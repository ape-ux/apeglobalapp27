// Process inbound EN/ES/PT WhatsApp or website quote requests (text, image, PDF, or voice note) and queue draft reply for staff approval.
query "gemini/quote-intake" verb=POST {
  auth = "user"
  description = "Run multilingual EN/ES/PT quote intake via Gemini and enqueue draft reply in ai_review_queue."

  input {
    int tenant_id filters=min:1
    int customer_id?
    text channel?="whatsapp" filters=trim
    text external_contact filters=trim
    text message_text? filters=trim
    text attachment_base64? filters=trim
    text attachment_mime_type? filters=trim
  }

  stack {
    function.run gemini_quote_intake {
      input = {
        tenant_id           : $input.tenant_id
        customer_id         : $input.customer_id
        user_id             : $auth.id
        channel             : $input.channel
        external_contact    : $input.external_contact
        message_text        : $input.message_text
        attachment_base64   : $input.attachment_base64
        attachment_mime_type: $input.attachment_mime_type
      }
    } as $intake
  }

  response = $intake
}
