# UK landing page — tracking and chatbot notes

## Events pushed to the GTM dataLayer (container GTM-5ZDQ4GC4)

Every event carries `market: UK`, `landing_page: uk_2027`, `tour`, and `click_id` +
`click_id_type` (Google Ads gclid / gbraid / wbraid, kept 90 days). The page pushes
`landing_country: UK, page_version: uk-v6` on load.

| Event | When it fires | Extra fields |
|---|---|---|
| `whatsapp_click` | Any WhatsApp button — **primary conversion** | `placement` (header, hero, planner, assistant, end, mobile), `enquiry_ref` |
| `quote_form_completed` | WhatsApp opened with passport and group size chosen | `placement`, `enquiry_ref` |
| `email_draft_opened` | Email enquiry draft opened | `enquiry_ref` |
| `package_selected` | Route changed in the planner or a route card | |
| `departure_selected` | Month or a provisional date chosen | `month`, `date_selected` |
| `testimonial_click` | A video review opened | |

Each WhatsApp message ends with `Ref: KTP-UK-XXXXXXXXXX`; a new reference is made after
every WhatsApp open. Suggested Google Ads setup: `quote_form_completed` as the primary
conversion, `whatsapp_click` and `email_draft_opened` as secondary.

## Matching real WhatsApp enquiries to ad clicks

Every WhatsApp message ends with `Ref: KTP-UK-XXXXXXXXXX`. The same reference is in the dataLayer
together with the click id. To count real conversations, qualified leads and bookings
(not just button clicks), record the Ref in your CRM or sheet when the chat arrives, then
upload those as offline conversions in Google Ads (click id + conversion name + time):
`whatsapp_message_received`, `qualified_lead`, `booking_confirmed`. To have the click id
available, send `enquiry_ref` and `click_id` to GA4 / a sheet from GTM.

## UK chatbot (Typebot) — opening flow to build before adding it back

The chatbot is removed from the UK page because its opening question ("are you looking for
the Kailash Mansarovar Yatra from Nepal?") reads like a wrong page to UK visitors.
Suggested opening for a UK-specific Typebot:

1. Namaste 🙏 Planning your Kailash Mansarovar Yatra from the UK in 2027?
2. Let me help you find suitable departure dates, passport requirements and the complete package cost.
3. Which passport do you hold? — British passport · British passport with OCI · Indian passport · Other passport
4. Preferred month? — May · June · July · August · September · Flexible
5. How many pilgrims?
6. Only then ask for their name, and hand over to WhatsApp with the answers filled in.

Pass the page's reference to Typebot with `prefilledVariables: { ref: <enquiry_ref> }` so chats
can be matched to ad clicks too.
