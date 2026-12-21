# UK landing page — tracking and chatbot notes

## Events pushed to the GTM dataLayer (container GTM-5ZDQ4GC4)

Every event carries: `landing_country` (UK), `enquiry_ref`, `click_id` + `click_id_type`
(the Google Ads gclid / gbraid / wbraid, kept for 90 days), `package`, `passport`, `month`, `departure`.

| Event | When it fires | Extra fields |
|---|---|---|
| `whatsapp_click` | Any WhatsApp button or the quote form opens WhatsApp | `cta_location`: header, hero, offer, package, dates, final_contact, footer, float, sticky, quote_form, custom_form |
| `package_selected` | A tour is chosen (dates, itinerary tab, "See dates", quote form) | `source` |
| `departure_selected` | A departure date is tapped | `departure_month` |
| `passport_selected` | A passport is chosen | `source` |
| `month_selected` | A month is chosen | `source` |
| `quote_form_completed` | The quote form or custom-Yatra form is submitted | `form`, `pilgrims` |
| `video_play` | The featured pilgrim video is played | `video_id` |
| `custom_planner_opened` | The custom-Yatra planner is opened | |

To set up in GTM: one Custom Event trigger per event name, a GA4 Event tag per trigger, and a
Google Ads Conversion tag on `quote_form_completed` and `whatsapp_click` (secondary conversions).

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
