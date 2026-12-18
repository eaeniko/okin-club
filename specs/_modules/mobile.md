# Module: Mobile (Expo / React Native)

Goes deeper into **Security**, **Data and privacy** and **Errors and edge cases** for the app. Base: A14 (Expo, EAS, stores), B12 (mobile security). Golden rule: the app keeps no secret and decides nothing on its own; the server decides.

## When to apply
- A new screen or flow in the app; login in the app; something stored on the device.
- A deep link (invite, password reset, sharing), WebView, push notifications.
- A new permission (camera, location, contacts, photos).
- An OTA update, a new build, an SDK change, a store submission.
- Working without internet.

## Sections to paste into the spec

### Platforms and delivery
- iOS, Android or both? Is the change JavaScript only (it can go by OTA) or native (it needs a new build and a store review)?

### Data on the device and login
- What is stored on the device? Do the tokens go to SecureStore? Is there something that must not stay on the device?
- Does the login open the system browser with PKCE? Which providers?

### Links that open the app
- Which links open the app? Do they use App Links and Universal Links on your domain?
- What does the link do without login? (Safe answer: it only opens the screen; an action with an effect asks for login and confirmation.)

### Permissions and stores
- Which new permission, at what moment is it requested and with which text explaining why?
- Does it change what the app collects (Data safety, App Privacy, policy)? Does the app have a login? Then it needs account deletion in the app and on the web.

### Offline and old versions
- What works without internet? Who is the source of truth when syncing?
- Does the API change in a way that breaks versions already installed on phones?

### Filled-in example (invite in the customer app of "Easy Booking")
> **Delivery:** Android and iOS; a new screen and a new deep link change `associatedDomains` and `intentFilters`, so it goes by a new build, not only by OTA.
> **Data:** session token in SecureStore; schedule cached for at most 7 days, with no payment data.
> **Links:** `https://app.easybooking.example/invite/<token>` as a Universal Link and an App Link; it opens the screen, requires login and asks "Accept invite?" before acting.
> **Permissions:** none new. **Stores:** Data safety unchanged; account deletion already exists.
> **Versions:** new endpoint `/v1/invites`; nothing removed from the API.

## Done when
- [ ] No secret in `EXPO_PUBLIC_`, in `extra` or in the code; tokens in SecureStore (B12).
- [ ] Deep links validate their parameters and require a session to act; no traffic without HTTPS in production.
- [ ] Only the permissions used, with text, requested at the moment of use.
- [ ] A native change goes by build; OTA with `runtimeVersion` (`fingerprint` policy) and restricted or signed publishing.
- [ ] Account deletion in the app and on the web; the stores' privacy information consistent (A14, B13).
- [ ] Tests with the Expo template's runner (`jest-expo`) and a Maestro flow of the main path (kit rule).
- [ ] Tested on a real device before submitting to the store.

## Reviewer
`mobile-reviewer`. A new back end: also `back-api-reviewer`. New personal data: `privacy-reviewer`.
