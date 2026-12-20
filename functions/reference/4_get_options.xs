// Retrieves active accessorials, package types, and conversion options.
function "reference/get_options" {
  input {
  }

  stack {
    db.query accessorial {
      where = `$db.accessorial.is_active`
      return = {type: "list"}
    } as $accessorials
  
    db.query option_package_type {
      where = `$db.option_package_type.is_active`
      return = {type: "list"}
    } as $package_types
  
    conditional {
      if (true) {
        db.query option_conversion_type {
          return = {type: "list"}
        } as $conversion_types
      }
    }
  }

  response = {
    accessorials    : $accessorials
    package_types   : $package_types
    conversion_types: $conversion_types
  }
}