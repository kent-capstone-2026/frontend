dev:
    bun i
    bun run start

# Build the iOS app on Expo's servers and send it to TestFlight. Takes about 10 to 15 minutes;
# Apple then needs a few more to process it before it shows in the TestFlight app.
# The build's settings come from .env.production.
testflight:
    bunx tsc --noEmit
    bunx eas-cli build --platform ios --profile production --auto-submit --non-interactive
