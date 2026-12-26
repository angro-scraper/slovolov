# Slovolov Growth Relay

Small server-side forwarder for the AMIA Growth API. The public browser endpoint accepts only visitor events; it rejects purchase, subscription, and child activity events. It never writes event payloads to disk or logs them, forwards only an allowlisted anonymous event schema, keeps the AMIA project key on the server, requires an exact HTTPS origin, limits request size, and applies a bounded in-memory burst limit. Origin checking is a browser boundary, not proof of request identity, so visitor counts remain approximate and must not be used as financial evidence.

## Local checks

```powershell
npm test
```

The installed AMIA launcher (`amia-cloud/automation/slovolov_growth_local.py`) reads the Slovolov-only project key from Windows Credential Manager and starts this Node service on `127.0.0.1:8766`. It forwards to `http://127.0.0.1:8765/api/growth/events`. The key stays on the laptop, and the Command Center's private Tailscale Serve route on port 443 remains separate.

## Production connection

The relay is currently local only. A future, separately approved Tailscale Funnel can publish **only this relay** on HTTPS port 8443. Do not point Funnel at port 8765 or replace the private Serve configuration on port 443. Once the public relay URL is verified, set `VITE_SLOVOLOV_GROWTH_RELAY_URL` in the existing Render static site's environment and rebuild the PWA. `render.yaml` keeps this build-time value unset; it does not create an extra Render web service. Render ignores `sync: false` changes on an existing Blueprint, so the existing service environment must be checked directly before deployment.

This connection depends on the laptop and AMIA process being online. Public browser requests can spoof the Origin header; visitor counts are approximate, not proof of users or purchases. No child data or purchase claims should be accepted from this endpoint. Never copy the project key into the PWA, browser storage, logs, Git, or Render.

The PWA has a parent-controlled opt-in that is off by default and sends only a session visitor event. Purchases and subscriptions require authenticated server-to-server store verification before they can be added to the AMIA funnel. Do not send child names, profiles, lesson activity, or other child data. A successful health check only means the relay process is running; it does not prove that the AMIA upstream is reachable.
