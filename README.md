# Beriko d.o.o. – website redesign

Upload the whole folder to the web host as-is. index.html is the home page.

Pages
  index.html                 Početna (hero slider, full sales letter, proizvodi, recenzije, FAQ, O nama)
  recenzije.html             All 15 review screenshots
  blog.html + 3 blog-*.html  Blog and the 3 full articles
  galerija-garaze/hale/kuce  Galleries (38 / 6 / 6 photos), click to enlarge
  upit-garaze/kuce/hale      Quote forms (same fields as the old site)
  hvala.html                 Thank-you page after a sent enquiry

Forms send to the same backend as the old site (Supabase function
"send-contact-email", same field names), then open hvala.html.
Google Ads tag AW-17494249772 + conversion and StatCounter are kept.

URLs differ from the old site (e.g. /recenzije -> /recenzije.html,
/garaze-upit -> /upit-garaze.html). Add redirects on the host so old
Google links keep working.

BEFORE LAUNCH: every page has <meta name="robots" content="noindex, nofollow">
so Google ignores the GitHub Pages preview. Change it back to
"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
(and hvala.html to "noindex, follow") when the site goes live on beriko.com.
