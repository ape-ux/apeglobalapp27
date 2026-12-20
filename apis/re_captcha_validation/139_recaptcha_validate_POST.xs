// This endpoint is used to validate that recaptcha is working.
query "recaptcha/validate" verb=POST {
  api_group = "reCAPTCHA Validation"

  input {
    text sample_field? filters=trim
    text g_recaptcha_response? filters=trim
  }

  stack {
    function.run "" {
      input = {g_recaptcha_response: $input.g_recaptcha_response}
    } as $func_1
  }

  response = {status: "success"}
}