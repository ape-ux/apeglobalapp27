query rates_air_freight verb=GET {
  input {
  }

  stack {
    db.query "Rates | Air Freight" {
      return = {type: "list"}
    } as $model
  }

  response = $model
}