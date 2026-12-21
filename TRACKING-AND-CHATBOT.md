# UK landing page — tracking and chatbot notes

## Events pushed to the GTM dataLayer (container GTM-5ZDQ4GC4)

Every event carries `landing_country` (UK), `enquiry_ref`, and `click_id` + `click_id_type`
(Google Ads gclid / gbraid / wbraid, kept 90 days). The page pushes `page_version: uk-v4` on load.

| Event | When it fires | Extra fields |
|---|---|---|
| `chat_cta_click` | A button that points to the Typebot concierge | `cta_location` |
| `chat_engaged` | The visitor answers the Typebot for the first time — **primary lead signal** | |
| `whatsapp_click` | Any WhatsApp button or a departure date | `cta_location`, `departure` |
| `call_click` | A phone number is tapped | `cta_location` |
| `passport_tab` | Passport switch used | `passport` |
| `month_tab`, `itinerary_expand`, `faq_open`, `video_play`, `pdf_download` | Engagement | |

Suggested Google Ads setup: `chat_engaged` and `whatsapp_click` as primary conversions,
`call_click` as secondary.

## Matching real WhatsApp enquiries to ad clicks

Every WhatsApp message ends with `Ref: UK-XXXXXX`. The same reference is in the dataLayer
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
