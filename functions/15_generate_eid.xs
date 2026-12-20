function generate_eid {
  input {
  }

  stack {
    var $eid_v1 {
      value = uuid()
    }
  
    var $eid_friendly {
      value = "EID-" ~ (now|to_timestamp) ~ "-" ~ (random:1000:9999)
    }
  }

  response = {eid_v1: $eid_v1, eid_friendly: $eid_friendly}
}