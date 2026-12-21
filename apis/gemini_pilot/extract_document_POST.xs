// Extract structured freight fields from a BOL, commercial invoice, packing list, or delivery photo and queue for human review.
query "gemini/documents/extract" verb=POST {
  auth = "user"
  description = "Extract structured freight fields with confidence scores using Gemini and enqueue in ai_review_queue."

  input {
    int tenant_id filters=min:1
    int customer_id?
    int shipment_id?
    text channel?="upload" filters=trim
    text file_name filters=trim
    text mime_type filters=trim
    text file_base64 filters=trim
    text file_url? filters=trim
    text notes? filters=trim
  }

  stack {
    function.run gemini_extract_freight_document {
      input = {
        tenant_id  : $input.tenant_id
        customer_id: $input.customer_id
        shipment_id: $input.shipment_id
        user_id    : $auth.id
        channel    : $input.channel
        file_name  : $input.file_name
        mime_type  : $input.mime_type
        file_base64: $input.file_base64
        file_url   : $input.file_url
        notes      : $input.notes
      }
    } as $extraction
  }

  response = $extraction
}
