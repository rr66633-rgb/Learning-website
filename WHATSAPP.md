# WhatsApp booking alerts

The server uses the Meta Cloud API directly. Keep WA_ENABLED unset until the sender is connected, the three Arabic templates are approved, billing is configured as needed, and the staff recipient has agreed to receive alerts. If your provider uses a different API, adapt the transport first.

Set WA_GRAPH_VERSION to the supported version including v, WA_SENDER_NUMBER to the sender in international digits without +, WA_PHONE_NUMBER_ID to the matching Meta sender ID, WA_TEAM_NUMBER to a different WhatsApp number in international digits without +, and WA_ACCESS_TOKEN in hosting secrets. Set WA_ENABLED=1 to enable. The server creates partyAlerts on startup. Existing bookings will not receive messages.

Only opted-in customers receive the two booking notifications. The team alert contains no customer contact details. Provider acceptance is not a delivery receipt. Check partyAlerts and server logs for failed, unknown or stuck sending states. Dispatch is best effort with no automatic retries. Review rate limits before activation and check acceptance and delivery with consenting test recipients.
