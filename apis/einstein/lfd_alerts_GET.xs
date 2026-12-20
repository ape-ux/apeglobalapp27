query "lfd_alerts" verb=GET {
  description = "Retrieves containers with WARNING, CRITICAL, or OVERDUE LFD status. Optionally sends email notifications for critical alerts."
  api_group = "einstein"

  input {
    bool send_email?=false {
      description = "Whether to send email notifications for critical/overdue alerts"
    }

    enum status? {
      values = ["WARNING", "CRITICAL", "OVERDUE", "ALL"]
      description = "Filter by specific LFD status (default: all non-OK statuses)"
    }
  }

  stack {
    conditional {
      description = "Query containers with LFD issues"
      if ($input.status == "ALL" || $input.status == null) {
        db.query "container_track" {
          where = $db.container_track.lfd_status != "OK" && $db.container_track.lfd_status != null
          sort = {container_track.days_until_lfd: "asc"}
          return = {type: "list"}
          description = "Get all containers with LFD alerts"
        } as $alert_containers
      }
      else {
        db.query "container_track" {
          where = $db.container_track.lfd_status == $input.status
          sort = {container_track.days_until_lfd: "asc"}
          return = {type: "list"}
          description = "Get containers with specific LFD status"
        } as $alert_containers
      }
    }

    var $alerts_by_status {
      value = {
        overdue: [],
        critical: [],
        warning: []
      }
      description = "Containers grouped by severity"
    }

    foreach ($alert_containers) {
      each as $container {
        var $alert_item {
          value = {
            id: $container.id,
            container_number: $container.container_number,
            master_bl: $container.master_bl,
            job_number: $container.job_number,
            go_date: $container.go_date,
            pier_lfd: $container.pier_lfd,
            days_until_lfd: $container.days_until_lfd,
            lfd_status: $container.lfd_status,
            location: $container.location,
            cfs_station: $container.cfs_station,
            vessel_name: $container.vessel_name,
            customer_reference: $container.customer_reference,
            last_stg_sync: $container.last_stg_sync
          }
          description = "Alert item data"
        }

        switch ($container.lfd_status) {
          case ("OVERDUE") {
            array.push $alerts_by_status.overdue {
              value = $alert_item
            }
          } break

          case ("CRITICAL") {
            array.push $alerts_by_status.critical {
              value = $alert_item
            }
          } break

          case ("WARNING") {
            array.push $alerts_by_status.warning {
              value = $alert_item
            }
          } break
        }

        conditional {
          description = "Create/update lfd_alert record for tracking"
          if ($container.lfd_status == "CRITICAL" || $container.lfd_status == "OVERDUE") {
            db.query "lfd_alert" {
              where = $db.lfd_alert.container_number == $container.container_number && $db.lfd_alert.resolved == false
              return = {type: "single"}
              description = "Check for existing unresolved alert"
            } as $existing_alert

            conditional {
              if ($existing_alert == null) {
                db.add "lfd_alert" {
                  data = {
                    container_number: $container.container_number,
                    alert_type: "PIER_LFD",
                    severity: ($container.lfd_status == "OVERDUE") ? "CRITICAL" : "URGENT",
                    title: "LFD Alert: " ~ $container.container_number,
                    message: "Container " ~ $container.container_number ~ " has " ~ (($container.days_until_lfd|abs)|to_text) ~ " days " ~ (($container.days_until_lfd < 0) ? "overdue" : "until LFD"),
                    days_remaining: $container.days_until_lfd,
                    expiration_date: $container.go_date,
                    acknowledged: false,
                    resolved: false
                  }
                  description = "Create LFD alert record"
                } as $new_alert
              }
            }
          }
        }
      }
    }

    var $summary {
      value = {
        total_alerts: $alert_containers|count,
        overdue_count: $alerts_by_status.overdue|count,
        critical_count: $alerts_by_status.critical|count,
        warning_count: $alerts_by_status.warning|count,
        generated_at: now
      }
      description = "Build response summary - Alert summary"
    }

    conditional {
      description = "Send email notification if requested"
      if ($input.send_email == true && ($alerts_by_status.overdue|count) + ($alerts_by_status.critical|count) > 0) {
        util.template_engine {
          value = """
            <h2>🚨 LFD Alert Report</h2>
            <p>Generated: {{ $var.summary.generated_at|format_timestamp("Y-m-d H:i:s", "UTC") }}</p>
            
            <h3>Summary</h3>
            <ul>
              <li><strong>Overdue:</strong> {{ $var.alerts_by_status.overdue|length }} containers</li>
              <li><strong>Critical:</strong> {{ $var.alerts_by_status.critical|length }} containers</li>
              <li><strong>Warning:</strong> {{ $var.alerts_by_status.warning|length }} containers</li>
            </ul>
            
            {% if $var.alerts_by_status.overdue|length > 0 %}
            <h3 style="color: red;">⛔ OVERDUE Containers</h3>
            <table border="1" cellpadding="5">
              <tr><th>Container</th><th>Days Overdue</th><th>Go Date</th><th>Location</th></tr>
              {% for c in $var.alerts_by_status.overdue %}
              <tr>
                <td>{{ c.container_number }}</td>
                <td>{{ c.days_until_lfd|abs }} days</td>
                <td>{{ c.go_date }}</td>
                <td>{{ c.location }}</td>
              </tr>
              {% endfor %}
            </table>
            {% endif %}
            
            {% if $var.alerts_by_status.critical|length > 0 %}
            <h3 style="color: orange;">⚠️ CRITICAL Containers (0-2 days)</h3>
            <table border="1" cellpadding="5">
              <tr><th>Container</th><th>Days Remaining</th><th>Go Date</th><th>Location</th></tr>
              {% for c in $var.alerts_by_status.critical %}
              <tr>
                <td>{{ c.container_number }}</td>
                <td>{{ c.days_until_lfd }} days</td>
                <td>{{ c.go_date }}</td>
                <td>{{ c.location }}</td>
              </tr>
              {% endfor %}
            </table>
            {% endif %}
            """
          description = "Generate HTML email content"
        } as $email_body

        util.send_email {
          service_provider = "xano"
          subject = "🚨 LFD Alert: " ~ ($alerts_by_status.overdue|count) ~ " Overdue, " ~ ($alerts_by_status.critical|count) ~ " Critical"
          message = $email_body
          description = "Send LFD alert email using Xano built-in service"
        } as $email_result

        var.update $summary {
          value = $summary|set:"email_sent":true
        }
      }
    }

    debug.log {
      value = {
        event: "lfd_alerts_generated",
        total: $summary.total_alerts,
        overdue: $summary.overdue_count,
        critical: $summary.critical_count,
        email_sent: ($input.send_email == true)
      }
      description = "Log alert generation"
    }
  }

  response = {
    summary: $summary,
    alerts: $alerts_by_status
  }
}
