# Put FitVerse online
1. Database: at neon.tech create a project and copy its connection string (postgresql://...). Tables are created on first start.
2. Push this folder to a GitHub repository. `.env` is ignored, so your key stays private.
3. At render.com choose New > Blueprint and pick the repository.
4. Enter DATABASE_URL (from Neon) and SARVAM_API_KEY. For CORS_ORIGINS and VITE_API_URL enter a placeholder such as https://example.com.
5. After the first deploy, set CORS_ORIGINS to the web URL and VITE_API_URL to the API URL (no trailing slashes).
   Redeploy both. The frontend must be rebuilt for VITE_API_URL to apply.
6. Check <API URL>/health, then register, do a workout and try the voice coach on a phone and a laptop.

Check each provider's free plan limits before the demo.
