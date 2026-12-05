# Private Liftie on Railway

Deploy the root Dockerfile in the same Railway environment as Vantage. Configure the health check as GET /health and keep Liftie on the private network. The listener defaults to port 3000 and accepts IPv4 and IPv6.

Set LIFTIE_USER_AGENT to your app, website, and contact address. LIFTIE_RESORTS optionally limits polling to a comma-separated list of Liftie resort IDs. For a Park City pilot, set it to parkcity. An unset or empty list enables the full catalog.

From another service in the same environment, query http://liftie.railway.internal:3000/api/resort/parkcity. The first resort refresh runs in the background. Check that lifts.status contains rows and timestamp.lifts is recent.

This image runs Liftie’s lift adapters and cache. The API entrypoint adds readiness and leaves weather, webcams, and the browser UI out of the service.
