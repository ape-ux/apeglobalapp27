function "sync_to_supabase" {
  // Sync data to Supabase
  input {
    text table? filters=trim
    json data?
    text conflict_columns?="id" filters=trim
  }

  stack {
    var $api_url {
      value = "https://" ~ $env.SUPABASE_PROJECT_ID ~ ".supabase.co/rest/v1/" ~ $input.table
    }

    api.request {
      url = $api_url
      method = "POST"
      params = $input.data
      headers = []|push:"apikey: " ~ $env.SUPABASE_SERVICE_ROLE_KEY|push:"Authorization: Bearer " ~ $env.SUPABASE_SERVICE_ROLE_KEY|push:"Content-Type: application/json"|push:"Prefer: resolution=merge-duplicates,conflict=" ~ $input.conflict_columns
      timeout = 30
    } as $response

    conditional {
      if ($response.response.status >= 400) {
        throw {
          name = "SyncError"
          value = "Failed to sync to Supabase: " ~ ($response.response.result|json_encode)
        }
      }
    }
  }

  response = $response.response.result
}
