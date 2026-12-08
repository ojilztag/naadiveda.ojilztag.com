# NAADIVEDA — Unified Wellness Website

Primary website: https://naadiveda.ojilztag.com/

This single GitHub repository contains the combined NAADIVEDA Traditional Wellness Centre website and THEE THYLAM product presentation/order flow.

## Project structure

- **NAADIVEDA** is the main brand and wellness-centre identity.
- **THEE THYLAM** is the one and only retail oil product featured on this website (100 mL).
- Wellness services, session information, safety guidance, product usage and the THEE THYLAM order form are maintained together in `index.html`.
- Product price currently displayed: ₹299; shipping: ₹70.
- The former `theethylam.ojilztag.com` address is treated as a legacy domain and should be configured at the domain provider to redirect to `https://naadiveda.ojilztag.com/`.

## Deployment

The GitHub Pages custom domain is set in `CNAME` to `naadiveda.ojilztag.com`. Point the primary domain's DNS to the existing GitHub Pages deployment using the DNS records required by GitHub Pages. Configure the legacy domain's forwarding separately at the domain/DNS provider; GitHub Pages supports one custom domain per Pages site.
