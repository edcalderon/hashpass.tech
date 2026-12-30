## [1.9.259](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.258...v1.9.259) (2026-12-30)


### Bug Fixes

* **mobile:** activate explorer pagination on first tap ([#695](https://github.com/hashpass-tech/hashpass.tech/issues/695)) ([c4fc09c](https://github.com/hashpass-tech/hashpass.tech/commit/c4fc09c7dfc60b33fb6f3a582658d4ef2636a042))
### Release Highlights
- activate explorer pagination on first tap (#695)

### Release scope
- Compared with: `v1.9.258` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.258](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.257...v1.9.258) (2026-12-30)


### Bug Fixes

* **inference:** apply A-quant output override ([ed36855](https://github.com/hashpass-tech/hashpass.tech/commit/ed3685546bf811e54ed13bab471db70f7acd44ea))
### Release Highlights
- apply A-quant output override

### Release scope
- Compared with: `v1.9.257` (the previous global release tag)

### Affected products & packages
- Database migrations
- Release tooling

## [1.9.257](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.256...v1.9.257) (2026-12-29)


### Bug Fixes

* **inference-console:** isolate deployment smoke scope ([b5d3434](https://github.com/hashpass-tech/hashpass.tech/commit/b5d343416b3360f5ecfd4e86f23afd8553c5bc0b))
* **inference-console:** normalize smoke model IDs ([9b6f8b6](https://github.com/hashpass-tech/hashpass.tech/commit/9b6f8b6e7911d4a16d8d80e79348f2ad49bb0e54))
* **inference-console:** repair model grants and key issuance ([27ee867](https://github.com/hashpass-tech/hashpass.tech/commit/27ee867fa3ad57c81f0052a1e0654f05392fd870))
* **inference:** grant quota cleanup and align rate reset headers ([5d609d2](https://github.com/hashpass-tech/hashpass.tech/commit/5d609d259bdb054b2c2e20e6f918a16a304b5245))
* **inference:** prevent client-controlled fallback routing ([6dede22](https://github.com/hashpass-tech/hashpass.tech/commit/6dede2280591d514ba3b31992563c5de311ec950))


### Features

* **inference-console:** show model limits in project console ([e62d695](https://github.com/hashpass-tech/hashpass.tech/commit/e62d695b51331bde458027a24238f5bd9de23a1b))
* **inference:** add project alias quotas and usage reporting ([5dab6f3](https://github.com/hashpass-tech/hashpass.tech/commit/5dab6f38cf10af89d4caca662b3b2fb11672ac38))
### Release Highlights
- show model limits in project console; add project alias quotas and usage reporting; prevent client-controlled fallback routing; grant quota cleanup and align rate reset headers; isolate deployment smoke scope; normalize smoke model IDs; repair model grants and key issuance

### Release scope
- Compared with: `v1.9.256` (the previous global release tag)

### Affected products & packages
- Database migrations

## [1.9.256](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.255...v1.9.256) (2026-12-29)


### Bug Fixes

* **migrations:** apply inference account schema ([db5ff07](https://github.com/hashpass-tech/hashpass.tech/commit/db5ff07dc43c2441e48c13224fc7e2a56daaf594))
### Release Highlights
- apply inference account schema

### Release scope
- Compared with: `v1.9.255` (the previous global release tag)

### Affected products & packages
- Release tooling

## [1.9.255](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.254...v1.9.255) (2026-12-29)


### Bug Fixes

* **inference-console:** clarify account control readiness ([c52f666](https://github.com/hashpass-tech/hashpass.tech/commit/c52f666e898cb9a6a57a4d764f4c2d93e86ca749))
* **inference-console:** correct partner account onboarding ([90b5402](https://github.com/hashpass-tech/hashpass.tech/commit/90b5402a02c2e686dab0744aa309a5f24881a151))
* **inference-console:** explain account creation readiness ([ea97dcf](https://github.com/hashpass-tech/hashpass.tech/commit/ea97dcfab351c3eed0d04ab6511a1dcab0c60d68))
* **inference-console:** scope partner account provisioning ([6c70137](https://github.com/hashpass-tech/hashpass.tech/commit/6c701370d3e8027e9ff4684d406ac9cfbbe1833b))


### Features

* **inference-console:** add project account management ([c326a6b](https://github.com/hashpass-tech/hashpass.tech/commit/c326a6b5ff840bf393585d0b37706fc1f788344b))
### Release Highlights
- add project account management; scope partner account provisioning; clarify account control readiness; explain account creation readiness; correct partner account onboarding

### Release scope
- Compared with: `v1.9.254` (the previous global release tag)

### Affected products & packages
- Self-hosted operations
- Release tooling

## [1.9.254](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.253...v1.9.254) (2026-12-29)


### Bug Fixes

* **release:** advance club docs past published tags ([50242cd](https://github.com/hashpass-tech/hashpass.tech/commit/50242cdcfc5aa4ba448b5030cc1a411f86ee0bef))
### Release Highlights
- add project account recovery; render nftables address sets in Ansible; advance club docs past published tags

### Release scope
- Compared with: `v1.9.253` (the previous global release tag)

### Affected products & packages
- Club web
- Database migrations
- Infrastructure
- Self-hosted operations
- Documentation
- Release tooling

## [1.9.253](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.252...v1.9.253) (2026-12-29)


### Bug Fixes

* **docs:** link MCP metadata to published guide ([845a92d](https://github.com/hashpass-tech/hashpass.tech/commit/845a92dfb2f998e1d86ed05111604cb14663072c))
* **inference:** bound MCP client registration storage ([8f1f1a8](https://github.com/hashpass-tech/hashpass.tech/commit/8f1f1a89103f483c849a7d1ca5b8b4b9f0238c82))
* **inference:** expose guarded project key route ([ad267e2](https://github.com/hashpass-tech/hashpass.tech/commit/ad267e207440807c56b8cbde61dcb2ef4b92d50d))
* **inference:** gate partner key issuance ([677857a](https://github.com/hashpass-tech/hashpass.tech/commit/677857a39650452981aaa509c8f5f3907b7cf095))
* **inference:** verify live OpenAI route ([120de09](https://github.com/hashpass-tech/hashpass.tech/commit/120de09ff554e8feda2a946b263b2984b26bbf34)), closes [#667](https://github.com/hashpass-tech/hashpass.tech/issues/667)

### Release scope
- Compared with: `v1.9.252` (the previous global release tag)

### Affected products & packages
- Database migrations
- Infrastructure
- Documentation

## [1.9.252](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.251...v1.9.252) (2026-12-28)


### Features

* **inference:** automate OpenAI routing smoke test ([#667](https://github.com/hashpass-tech/hashpass.tech/issues/667)) ([41f116d](https://github.com/hashpass-tech/hashpass.tech/commit/41f116df7892ce999e0a7aa7474dd191ed6570a8))
### Release Highlights
- automate OpenAI routing smoke test (#667)

### Release scope
- Compared with: `v1.9.251` (the previous global release tag)

### Affected products & packages
- Database migrations
- Release tooling

## [1.9.251](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.250...v1.9.251) (2026-12-28)


### Bug Fixes

* **ci:** exclude OVH baseline from AWS infra deploy ([e3edb98](https://github.com/hashpass-tech/hashpass.tech/commit/e3edb980b17e8917fa519e4c85644d828c4a1858))
* **inference-console:** accept GitHub OIDC endpoint hosts ([8057ec2](https://github.com/hashpass-tech/hashpass.tech/commit/8057ec25bb58f3d4503471c3ab94e78b046c37bc))
* **inference-console:** bootstrap private deployment runner ([6835d12](https://github.com/hashpass-tech/hashpass.tech/commit/6835d12220d211dc38a534df519dc3486622ea32))
* **inference-console:** clarify volume guard failures ([1b4b2dc](https://github.com/hashpass-tech/hashpass.tech/commit/1b4b2dcd43e9d2027eb51c9c27a11535243681a5))
* **inference-console:** classify Tailscale failures safely ([5fb7c97](https://github.com/hashpass-tech/hashpass.tech/commit/5fb7c971fbbb3a58f0496c1656ceb2042d7b2c28))
* **inference-console:** diagnose tailscale oidc claims ([2548585](https://github.com/hashpass-tech/hashpass.tech/commit/254858546473915dc0f96e3d4cd289d638b2a99b))
* **inference-console:** distinguish tailscale access failures ([cb090f1](https://github.com/hashpass-tech/hashpass.tech/commit/cb090f17dc8e89689a346a8a1a892720f63fb21b))
* **inference-console:** harden private secret deployment ([f22865c](https://github.com/hashpass-tech/hashpass.tech/commit/f22865cbd75be67dab23b4417c96b0d9e84799bb))
* **inference-console:** keep Bifrost config under runner workspace ([0656546](https://github.com/hashpass-tech/hashpass.tech/commit/06565465070bb837be8cfb8b00122018b17b8fbf))
* **inference-console:** parse rendered version footer in deploy check ([8b61c6c](https://github.com/hashpass-tech/hashpass.tech/commit/8b61c6caad599403314f3ce79dc69d4bf98b109a))
* **inference-console:** parse runtime device id reliably ([14115c6](https://github.com/hashpass-tech/hashpass.tech/commit/14115c6bdd61ee2f87bd64e4f669da8023cb8268))
* **inference-console:** probe private gateway health ([5135e3b](https://github.com/hashpass-tech/hashpass.tech/commit/5135e3b31c99b6bcfc0afd1189cbc2ed946fa6cf))
* **inference-console:** publish branded dashboard and verify QR origin ([74b1b4a](https://github.com/hashpass-tech/hashpass.tech/commit/74b1b4ae9dd4111820976028695bb541a04837d4))
* **inference-console:** reject malformed auth cookies ([2be1852](https://github.com/hashpass-tech/hashpass.tech/commit/2be1852f429664f00c386521e1d3b68099317811))
* **inference-console:** remove runner Node dependency ([d8f25de](https://github.com/hashpass-tech/hashpass.tech/commit/d8f25de31c55095517fad98259c6a72cd54e7e10))
* **inference-console:** report Serve bootstrap failure cause ([2a83c7a](https://github.com/hashpass-tech/hashpass.tech/commit/2a83c7a45f459769fc1d653e7a7e8eb6c4601604))
* **inference-console:** require isolated runtime storage ([133d26b](https://github.com/hashpass-tech/hashpass.tech/commit/133d26bcc42d0dc12cea78f83bcc21102dfb1e42))
* **inference-console:** trim Docker build context ([2deb905](https://github.com/hashpass-tech/hashpass.tech/commit/2deb90508b05a806abc0d6b323457fe70812fe4a))
* **inference-console:** use tailscale github action ([bd7ea03](https://github.com/hashpass-tech/hashpass.tech/commit/bd7ea036daf024928ce1bd8e9eaa63295e98aaa9))
* **inference-console:** validate Infisical dotenv export ([3ee2432](https://github.com/hashpass-tech/hashpass.tech/commit/3ee2432b8ddbdc2db7cdba8150219432d12933e5))
* **inference-console:** validate public tailscale oidc settings ([c9d8dda](https://github.com/hashpass-tech/hashpass.tech/commit/c9d8dda9a3b39d73f4f2bbfffcff68a22cb227fc))
* **inference-relay:** handle missing Docker IPAM config ([585c175](https://github.com/hashpass-tech/hashpass.tech/commit/585c17548478d885916294ec99a42deed8dbd6d9))
* **inference:** align Bifrost relay runtime ([226de72](https://github.com/hashpass-tech/hashpass.tech/commit/226de7223f2e5c0a7c575ed40d8643ac14c6b6a3))
* **inference:** keep relay gateway on private Docker network ([9ccce4e](https://github.com/hashpass-tech/hashpass.tech/commit/9ccce4e7e7374062d1993e6826ed8427da59e623))
* **inference:** narrow Serve tag ownership ([774d617](https://github.com/hashpass-tech/hashpass.tech/commit/774d6173178c6a7b68e4c5b50626fd91d9c1cf99))
* **infra:** prefer Hashpass secrets and gate console access ([d017434](https://github.com/hashpass-tech/hashpass.tech/commit/d017434308cc000e83039a2a2c29ddb48e5e11c8))
* **mobile:** reject deprecated CIG Infisical origin ([#647](https://github.com/hashpass-tech/hashpass.tech/issues/647)) ([2da81e8](https://github.com/hashpass-tech/hashpass.tech/commit/2da81e8389604eec91cef7310e87f6bb769f8e0a))


### Features

* **inference-console:** add browser sign-in fallback ([52c55f6](https://github.com/hashpass-tech/hashpass.tech/commit/52c55f6b410a1ce8d7cf5ba5897792d74737d45e))
* **inference-console:** add private Tailscale Serve route ([#668](https://github.com/hashpass-tech/hashpass.tech/issues/668)) ([6261da3](https://github.com/hashpass-tech/hashpass.tech/commit/6261da37435ecf17733b2f8987024b05263615c3))
* **inference-console:** add version footer and anti-framing ([f4b332d](https://github.com/hashpass-tech/hashpass.tech/commit/f4b332d656386a2e41378cde282617079c698980))
* **inference-console:** cap relay concurrency at eight ([9b5a32e](https://github.com/hashpass-tech/hashpass.tech/commit/9b5a32ee00a813d4a357216564f947c76d6fdac4))
* **inference-console:** deploy through private OIDC relay ([37e6990](https://github.com/hashpass-tech/hashpass.tech/commit/37e6990253f595ba69b0f2e3d7956e2810a1a0ef))
* **inference-console:** expose protected Bifrost dashboard ([66f98ee](https://github.com/hashpass-tech/hashpass.tech/commit/66f98ee863ccb11a248d5c24603da6adb9afb931))
* **inference:** add restricted project API ([eba87a5](https://github.com/hashpass-tech/hashpass.tech/commit/eba87a547257fac7b837aa4922138d8e3c6585bf))
### Release Highlights
- add restricted project API; expose protected Bifrost dashboard; add browser sign-in fallback; add version footer and anti-framing; add private Tailscale Serve route (#668); cap relay concurrency at eight; deploy through private OIDC relay; reject malformed auth cookies; parse rendered version footer in deploy check; validate Infisical dotenv export; publish branded dashboard and verify QR origin; keep Bifrost config under runner workspace; probe private gateway health; narrow Serve tag ownership; keep relay gateway on private Docker network; align Bifrost relay runtime; report Serve bootstrap failure cause; handle missing Docker IPAM config; reject deprecated CIG Infisical origin (#647); prefer Hashpass secrets and gate console access; harden private secret deployment; parse runtime device id reliably; diagnose tailscale oidc claims; use tailscale github action; validate public tailscale oidc settings; distinguish tailscale access failures; classify Tailscale failures safely; clarify volume guard failures; accept GitHub OIDC endpoint hosts; remove runner Node dependency; exclude OVH baseline from AWS infra deploy; bootstrap private deployment runner; trim Docker build context; require isolated runtime storage

### Release scope
- Compared with: `v1.9.250` (the previous global release tag)

### Affected products & packages
- Mobile app
- QR links API
- Database migrations
- Infrastructure
- Self-hosted operations
- Documentation
- Release tooling

## [1.9.250](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.249...v1.9.250) (2026-12-26)


### Bug Fixes

* **inference-console:** deploy image by digest ([f0eeb31](https://github.com/hashpass-tech/hashpass.tech/commit/f0eeb31441bfd7d7b1fac45bd3577c930465260b))
* **inference-console:** omit missing public directory ([6bd17e0](https://github.com/hashpass-tech/hashpass.tech/commit/6bd17e034d33e3cf52bf686fb9ca20a9e3e6d197))


### Features

* **inference-console:** add standalone release flow ([9d9c5d2](https://github.com/hashpass-tech/hashpass.tech/commit/9d9c5d2fe6635c56a090465e8077e7421ffd28c8))
### Release Highlights
- add standalone release flow; omit missing public directory; deploy image by digest

### Release scope
- Compared with: `v1.9.249` (the previous global release tag)

### Affected products & packages
- Self-hosted operations
- Documentation
- Release tooling

## [1.9.249](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.248...v1.9.249) (2026-12-26)


### Features

* add internal inference relay console ([880da5a](https://github.com/hashpass-tech/hashpass.tech/commit/880da5a52f70abd00cf33db5bc5f8d365d9959d4))
### Release Highlights
- add internal inference relay console

### Release scope
- Compared with: `v1.9.248` (the previous global release tag)

### Affected products & packages
- Mobile app
- QR links API
- SDK
- Database migrations
- Infrastructure
- Self-hosted operations
- Release tooling

## [1.9.248](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.247...v1.9.248) (2026-12-24)


### Features

* **infra:** add hardened Infisical and status platform ([#644](https://github.com/hashpass-tech/hashpass.tech/issues/644) [#662](https://github.com/hashpass-tech/hashpass.tech/issues/662) [#663](https://github.com/hashpass-tech/hashpass.tech/issues/663) [#664](https://github.com/hashpass-tech/hashpass.tech/issues/664)) ([592771b](https://github.com/hashpass-tech/hashpass.tech/commit/592771b83596d0e8a0b4db68b982db72be742602))
### Release Highlights
- add hardened Infisical and status platform (#644 #662 #663 #664)

### Release scope
- Compared with: `v1.9.247` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Documentation
- Release tooling

## [1.9.247](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.246...v1.9.247) (2026-12-21)
### Released
- Version 1.9.247 release

### Release scope
- Compared with: `v1.9.246` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.246](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.245...v1.9.246) (2026-12-21)


### Bug Fixes

* **ci:** stop checking retired site pipelines ([1e0e258](https://github.com/hashpass-tech/hashpass.tech/commit/1e0e258cd29fe0a4724b7d56eec472a955d538d8))
* **ios:** correct Explore app store screenshots ([6595406](https://github.com/hashpass-tech/hashpass.tech/commit/6595406179f1430b2bd304fe88ac65ff5e9a2163))
* **mobile:** add iPhone and iPad frames to store screenshots ([ef6883b](https://github.com/hashpass-tech/hashpass.tech/commit/ef6883bd443220451309f3fbdf2defa742e96ce4))
* **mobile:** guard screenshot-only App Store uploads ([29d08c1](https://github.com/hashpass-tech/hashpass.tech/commit/29d08c1b0efc10a6f94468aec152d8aeb15b923b))
* **mobile:** refine iOS dashboard and wallet UI ([73a80a1](https://github.com/hashpass-tech/hashpass.tech/commit/73a80a18ffb74d86489dffb185e290c1cb726a25))
* **mobile:** refresh App Store review screenshots ([5d2c25f](https://github.com/hashpass-tech/hashpass.tech/commit/5d2c25fcfe2462257783b6820f6ba028bdcf4f17)), closes [#650](https://github.com/hashpass-tech/hashpass.tech/issues/650)
* **mobile:** remove wallet screenshot from App Store set ([43b0d76](https://github.com/hashpass-tech/hashpass.tech/commit/43b0d76471c3a164b2094c0aa8e919ab89a20c85)), closes [#650](https://github.com/hashpass-tech/hashpass.tech/issues/650)


### Features

* **mobile:** add screenshot-only App Store upload mode ([17e0d2e](https://github.com/hashpass-tech/hashpass.tech/commit/17e0d2e12adcb758f299e30887ef5bc997f5a20c)), closes [#650](https://github.com/hashpass-tech/hashpass.tech/issues/650)
### Release Highlights
- add screenshot-only App Store upload mode; refine iOS dashboard and wallet UI; correct Explore app store screenshots; guard screenshot-only App Store uploads; add iPhone and iPad frames to store screenshots; remove wallet screenshot from App Store set; refresh App Store review screenshots; stop checking retired site pipelines

### Release scope
- Compared with: `v1.9.245` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.245](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.244...v1.9.245) (2026-12-21)
### Released
- Version 1.9.245 release

### Release scope
- Compared with: `v1.9.244` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- QR links API
- Auth
- Infrastructure
- Documentation
- Release tooling

## [1.9.244](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.241...v1.9.244) (2026-12-20)


### Features

* refresh dashboard and wallet flows ([ace5164](https://github.com/hashpass-tech/hashpass.tech/commit/ace51642c51d4383b59ea76e1347e7c276885c67))
### Release Highlights
- refresh dashboard and wallet flows

### Release scope
- Compared with: `v1.9.241` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.243](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.241...v1.9.243) (2026-12-20)


### Features

* refresh dashboard and wallet flows ([ace5164](https://github.com/hashpass-tech/hashpass.tech/commit/ace51642c51d4383b59ea76e1347e7c276885c67))
### Release Highlights
- refresh dashboard and wallet flows

### Release scope
- Compared with: `v1.9.241` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.242](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.241...v1.9.242) (2026-12-20)


### Features

* refresh dashboard and wallet flows ([ace5164](https://github.com/hashpass-tech/hashpass.tech/commit/ace51642c51d4383b59ea76e1347e7c276885c67))
### Release Highlights
- refresh dashboard and wallet flows

### Release scope
- Compared with: `v1.9.241` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.241](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.240...v1.9.241) (2026-12-19)


### Bug Fixes

* **agent-core:** normalize inference endpoint path ([0f885ba](https://github.com/hashpass-tech/hashpass.tech/commit/0f885ba910ab2f2bc4b8e61717f79188c36e9a93))
* **infra:** correct Infisical edge configuration and status ([734813c](https://github.com/hashpass-tech/hashpass.tech/commit/734813cc085642e3a6459d9f12af48d2badd0647))
* **infra:** require unique Infisical recovery credentials ([3c157c9](https://github.com/hashpass-tech/hashpass.tech/commit/3c157c9a407808d82b928bfc9c584ba3a4a0e356))
* **infra:** use supported OVH provider settings ([de3e824](https://github.com/hashpass-tech/hashpass.tech/commit/de3e8248a49807a747a8dbd0e309baf33fbcb204))


### Features

* **agent-core:** add .dockerignore ([8c4059e](https://github.com/hashpass-tech/hashpass.tech/commit/8c4059ef16259160d6eb4990ae41e19ba635f2d5))
* **agent-core:** add .gitignore ([94c9f13](https://github.com/hashpass-tech/hashpass.tech/commit/94c9f13f33ff029a6efb2c8b78cf8b2496827927))
* **agent-core:** add compose.yaml ([fe4ef41](https://github.com/hashpass-tech/hashpass.tech/commit/fe4ef41f12d18188a619d7ef9d05d69340ed0774))
* **agent-core:** add Dockerfile ([d2b4bdb](https://github.com/hashpass-tech/hashpass.tech/commit/d2b4bdb6862eaeca7d96c3fdf957bb5cda79a1ba))
* **agent-core:** add docs/architecture.md ([e73d0d0](https://github.com/hashpass-tech/hashpass.tech/commit/e73d0d00c9d3ac47d03d755e087ceef41c1847aa))
* **agent-core:** add infra/ovh/main.tf ([2666e4d](https://github.com/hashpass-tech/hashpass.tech/commit/2666e4d647f6bab328ee50656a6f9e9cc9c5d6a4))
* **agent-core:** add k8s/base/kustomization.yaml ([6f0360f](https://github.com/hashpass-tech/hashpass.tech/commit/6f0360f7332581a1af4c8824d63682e3230d5fa4))
* **agent-core:** add k8s/base/resources.yaml ([4b74901](https://github.com/hashpass-tech/hashpass.tech/commit/4b74901d0daf06835116ff782e6c7089bc74dfdd))
* **agent-core:** add opt-in OpenAI-compatible inference ([a33b5bf](https://github.com/hashpass-tech/hashpass.tech/commit/a33b5bf3b124d799df1811f6d046cab0613d8093))
* **agent-core:** add package.json ([905bc3b](https://github.com/hashpass-tech/hashpass.tech/commit/905bc3b5cd877dac2a12cc16b9cc5fc703d128eb))
* **agent-core:** add README.md ([99772ec](https://github.com/hashpass-tech/hashpass.tech/commit/99772ecc68e47328a484bc1d0696f819df603538))
* **agent-core:** add src/server.ts ([04c6b97](https://github.com/hashpass-tech/hashpass.tech/commit/04c6b97e12ad5da838b7b0413cd082b9f4b55b7b))
* **agent-core:** add src/types.ts ([3c9faf9](https://github.com/hashpass-tech/hashpass.tech/commit/3c9faf90653e0641b9dd4036e1d070ec5381d6bc))
* **agent-core:** add tests/server.test.ts ([8891127](https://github.com/hashpass-tech/hashpass.tech/commit/88911277927e6afa6a66dfffe60f2fd8c927be2a))
* **agent-core:** add tsconfig.json ([99620ec](https://github.com/hashpass-tech/hashpass.tech/commit/99620ec4e4648863e28d889cc2d43fe0ffa8b979))
* **infra:** add OVH host provisioning for Infisical ([0d0ab56](https://github.com/hashpass-tech/hashpass.tech/commit/0d0ab5671bc1027e256032d2a6c8bc3e66e0d96e))
* **infra:** add portable self-hosted Infisical package ([ff1a069](https://github.com/hashpass-tech/hashpass.tech/commit/ff1a069fd9ae221d8626504faae77d460e2097cf))
* **infra:** add portable self-hosted Infisical package ([fbe5607](https://github.com/hashpass-tech/hashpass.tech/commit/fbe56078bccbef672f7411d5553224d9ef0844df))
* **infra:** add portable self-hosted Infisical package ([9cb15b3](https://github.com/hashpass-tech/hashpass.tech/commit/9cb15b345858ac14720f96bdc683f26dd33643c2))
* **infra:** add portable self-hosted Infisical package ([f005c58](https://github.com/hashpass-tech/hashpass.tech/commit/f005c58575ee3670cd450d33b6d290562c9ee0db))
* **infra:** add portable self-hosted Infisical package ([bd78cd1](https://github.com/hashpass-tech/hashpass.tech/commit/bd78cd1b908e1aeb84bb784c9ef671ad2a41c24f))
* **infra:** add portable self-hosted Infisical package ([e1adb0e](https://github.com/hashpass-tech/hashpass.tech/commit/e1adb0e8425e291fff7df2b184aa83020a1747fc))
* **infra:** add portable self-hosted Infisical package ([a28d328](https://github.com/hashpass-tech/hashpass.tech/commit/a28d328d097f0a9b2ba72a905871e351e82c32dd))
* **infra:** add portable self-hosted Infisical package ([4930c8e](https://github.com/hashpass-tech/hashpass.tech/commit/4930c8e1174974676a2a5ddedab9310e22b1fcab))
* **infra:** add restricted Infisical Route 53 edge ([923c4e9](https://github.com/hashpass-tech/hashpass.tech/commit/923c4e9c9edb87ec901bbb6971c15d50c9624d1d))
* **infra:** add secure backup and deployment controls ([50892b8](https://github.com/hashpass-tech/hashpass.tech/commit/50892b8acc1ba0cbe87dff3ba17ea4b9fad80326))
* **infra:** add secure backup and deployment controls ([0ea0fbb](https://github.com/hashpass-tech/hashpass.tech/commit/0ea0fbb7fafd57dc8ed0c188abcc4d41ecabbb8f))
* **infra:** add secure backup and deployment controls ([db07886](https://github.com/hashpass-tech/hashpass.tech/commit/db07886b4077c69fc5d6a3001d6048132446f9ef))
* **infra:** add secure backup and deployment controls ([7f1bcda](https://github.com/hashpass-tech/hashpass.tech/commit/7f1bcdaa0621f1084ec321b7423dac6d37853f08))
* **infra:** add secure backup and deployment controls ([e8e0445](https://github.com/hashpass-tech/hashpass.tech/commit/e8e0445ef5b628ec87f6f12d0dc3c1fda2aed640))
* **infra:** secure Infisical SMTP bootstrap and document live baseline ([f5d229b](https://github.com/hashpass-tech/hashpass.tech/commit/f5d229bf7a8c7aa1d87977af02882176f0db966c))
* **infra:** use OVH native public cloud provider ([30b13db](https://github.com/hashpass-tech/hashpass.tech/commit/30b13db008075aa855b2d6e0b31e779d1870c3d4))
### Release Highlights
- secure Infisical SMTP bootstrap and document live baseline; add restricted Infisical Route 53 edge; add OVH host provisioning for Infisical; add secure backup and deployment controls; add portable self-hosted Infisical package; use OVH native public cloud provider; add opt-in OpenAI-compatible inference; add docs/architecture.md; add infra/ovh/main.tf; add k8s/base/resources.yaml; add k8s/base/kustomization.yaml; add compose.yaml; add Dockerfile; add tests/server.test.ts; add src/server.ts; add src/types.ts; add .dockerignore; add .gitignore; add tsconfig.json; add package.json; add README.md; correct Infisical edge configuration and status; use supported OVH provider settings; require unique Infisical recovery credentials; normalize inference endpoint path

### Release scope
- Compared with: `v1.9.240` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Documentation

## [1.9.240](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.239...v1.9.240) (2026-11-25)


### Bug Fixes

* **links:** log artwork publish failures safely ([afee5c2](https://github.com/hashpass-tech/hashpass.tech/commit/afee5c24fbda8bfbad7916d81d651029760efc37))
### Release Highlights
- log artwork publish failures safely

### Release scope
- Compared with: `v1.9.239` (the previous global release tag)

### Affected products & packages
- Club web
- QR links API

## [1.9.239](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.238...v1.9.239) (2026-11-25)


### Bug Fixes

* **links:** allow canonical CBWeek artwork URLs ([f990d60](https://github.com/hashpass-tech/hashpass.tech/commit/f990d603ff269dbf9c3faf6fc111623a9a157f73))
### Release Highlights
- allow canonical CBWeek artwork URLs

### Release scope
- Compared with: `v1.9.238` (the previous global release tag)

### Affected products & packages
- Club web
- QR links API
- Database migrations
- Release tooling

## [1.9.238](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.237...v1.9.238) (2026-11-24)


### Features

* **club:** polish CBWeek attendee artwork ([#524](https://github.com/hashpass-tech/hashpass.tech/issues/524)) ([27c62bc](https://github.com/hashpass-tech/hashpass.tech/commit/27c62bc8cc502cb0476efc78715ba1adc0843765))
### Release Highlights
- polish CBWeek attendee artwork (#524)

### Release scope
- Compared with: `v1.9.237` (the previous global release tag)

### Affected products & packages
- Club web

## [1.9.237](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.236...v1.9.237) (2026-11-24)


### Bug Fixes

* **ci:** validate CBWeek production build config ([d8050cc](https://github.com/hashpass-tech/hashpass.tech/commit/d8050cca3a3dd8eec6c7e4f73fb68e7e4ca8c765)), closes [#524](https://github.com/hashpass-tech/hashpass.tech/issues/524)
### Release Highlights
- validate CBWeek production build config

### Release scope
- Compared with: `v1.9.236` (the previous global release tag)

### Affected products & packages
- Release tooling

## [1.9.236](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.235...v1.9.236) (2026-11-24)


### Features

* **attending:** add CBWeek artwork routes ([63f3dc3](https://github.com/hashpass-tech/hashpass.tech/commit/63f3dc3c1cfb44ea491ab0fa6a8266a530e7998c))
### Release Highlights
- add CBWeek artwork routes

### Release scope
- Compared with: `v1.9.235` (the previous global release tag)

### Affected products & packages
- Club web
- Infrastructure
- Release tooling

## [1.9.235](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.234...v1.9.235) (2026-11-24)


### Bug Fixes

* **cbweek:** resolve event config in Storybook ([bb6c6cd](https://github.com/hashpass-tech/hashpass.tech/commit/bb6c6cd9126ea1fa5b29062ec512f22e43092587))
### Release Highlights
- resolve event config in Storybook

### Release scope
- Compared with: `v1.9.234` (the previous global release tag)

### Affected products & packages
- Documentation

## [1.9.234](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.233...v1.9.234) (2026-11-24)


### Features

* **cbweek:** add production tenant landing ([c562847](https://github.com/hashpass-tech/hashpass.tech/commit/c562847da43e926a9d752543855adb628f7080bc))
### Release Highlights
- add production tenant landing

### Release scope
- Compared with: `v1.9.233` (the previous global release tag)

### Affected products & packages
- Club web
- Companion
- Mobile app
- QR links API
- Infrastructure
- Documentation
- Release tooling

## [1.9.233](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.232...v1.9.233) (2026-11-19)


### Bug Fixes

* **ios:** improve social icon contrast, header safe area and pass back layout ([435e460](https://github.com/hashpass-tech/hashpass.tech/commit/435e46002458b28ab37dde58b22164798977541f))
### Release Highlights
- improve social icon contrast, header safe area and pass back layout

### Release scope
- Compared with: `v1.9.232` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.232](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.231...v1.9.232) (2026-11-18)


### Bug Fixes

* **ios:** pin the fmt pod to C++17 for Xcode 26 ([f8c67c0](https://github.com/hashpass-tech/hashpass.tech/commit/f8c67c0258121351e3c9dab895557e915d430860))
### Release Highlights
- pin the fmt pod to C++17 for Xcode 26

### Release scope
- Compared with: `v1.9.231` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.231](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.230...v1.9.231) (2026-11-18)
### Released
- Version 1.9.231 release

### Release scope
- Compared with: `v1.9.230` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.230](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.229...v1.9.230) (2026-11-18)


### Bug Fixes

* **ios:** make RecaptchaInterop modular for AppCheckCore ([7de4a24](https://github.com/hashpass-tech/hashpass.tech/commit/7de4a24c1d874d2810f3402213ec89819fe31f96))
* **ios:** resolve Expo workspace and IPA paths from the app root ([3a51e0a](https://github.com/hashpass-tech/hashpass.tech/commit/3a51e0a51ffc5cd67d16035098d1b8d5a706c30a))
* **ios:** scope modular headers to the Swift pod dependencies ([55b2dbf](https://github.com/hashpass-tech/hashpass.tech/commit/55b2dbfe4d4a27b81a3d4d729eb9638d4c26ade4))
* **ios:** use a temporary CI keychain for signing and cap the job at 60 minutes ([7f0928d](https://github.com/hashpass-tech/hashpass.tech/commit/7f0928de35ac2db79f9780fc09798840a6fe5e06))
* **ios:** use manual signing with the Match profile for the app target ([5eaab02](https://github.com/hashpass-tech/hashpass.tech/commit/5eaab02e693825dae6d33747f97851efedb6d74d))
### Release Highlights
- use a temporary CI keychain for signing and cap the job at 60 minutes; make RecaptchaInterop modular for AppCheckCore; scope modular headers to the Swift pod dependencies; use manual signing with the Match profile for the app target; resolve Expo workspace and IPA paths from the app root

### Release scope
- Compared with: `v1.9.229` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.229](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.228...v1.9.229) (2026-11-18)


### Features

* **ios:** add image picker usage string, push production mode, and export-compliance flag ([474f297](https://github.com/hashpass-tech/hashpass.tech/commit/474f297cb53bd9692ac5a342bcee59abf363c8b4))
### Release Highlights
- add image picker usage string, push production mode, and export-compliance flag

### Release scope
- Compared with: `v1.9.228` (the previous global release tag)

### Affected products & packages
- Club web
- Documentation
- Release tooling

## [1.9.228](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.227...v1.9.228) (2026-11-17)


### Bug Fixes

* **db:** backfill general CBWeek 2026 passes for every verified account ([4d80942](https://github.com/hashpass-tech/hashpass.tech/commit/4d8094232a4fa2a106197c3178d093c255866b72))
* **db:** register the cbweek2026 chat room in production ([e1fe2d9](https://github.com/hashpass-tech/hashpass.tech/commit/e1fe2d9eba7e115d3babfe774f5e25424beb804b))


### Features

* **cbweek:** publish official Welcome Drink and Main Day hours and let admins manage event speakers ([dafd9c9](https://github.com/hashpass-tech/hashpass.tech/commit/dafd9c921c1a04dc52a5ddb472ff5d9a43f5ebf7))
* **cbweek:** venue photos, real durations and official day labels for the agenda ([2df58c8](https://github.com/hashpass-tech/hashpass.tech/commit/2df58c86e666329daffb9f6053b6c11bea68d9a0))
### Release Highlights
- venue photos, real durations and official day labels for the agenda; publish official Welcome Drink and Main Day hours and let admins manage event speakers; backfill general CBWeek 2026 passes for every verified account; register the cbweek2026 chat room in production

### Release scope
- Compared with: `v1.9.227` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- Database migrations
- Release tooling

## [1.9.227](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.226...v1.9.227) (2026-11-17)


### Features

* **db:** seed official CBWeek 2026 speakers and register contact messaging ([6fb6a33](https://github.com/hashpass-tech/hashpass.tech/commit/6fb6a333eb8384b22e134faf66c1fe837c4a1b29))
### Release Highlights
- seed official CBWeek 2026 speakers and register contact messaging

### Release scope
- Compared with: `v1.9.226` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Release tooling

## [1.9.226](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.225...v1.9.226) (2026-11-16)


### Features

* **wallet:** polish native PIN keypad ([#622](https://github.com/hashpass-tech/hashpass.tech/issues/622)) ([0115444](https://github.com/hashpass-tech/hashpass.tech/commit/0115444f79296d0bd0353aeca626bb8382e5acae))
### Release scope
- Compared with: `v1.9.225` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI
- Database migrations
- Documentation

### Release Highlights
- polish native PIN keypad (#622); add contact messaging and pending-reply notifications; secure messaging and oauth sessions

## [1.9.225](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.224...v1.9.225) (2026-11-16)


### Bug Fixes

* **mobile:** polish wallet and PIN mobile layout ([#622](https://github.com/hashpass-tech/hashpass.tech/issues/622)) ([a7dc4cb](https://github.com/hashpass-tech/hashpass.tech/commit/a7dc4cbaeaf2d9bf6edba111ec67cac54d70efee))
### Release Highlights
- polish wallet and PIN mobile layout (#622)

### Release scope
- Compared with: `v1.9.224` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.224](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.223...v1.9.224) (2026-11-15)


### Bug Fixes

* **security:** preserve authenticator handoffs and contact drafts ([8ebda46](https://github.com/hashpass-tech/hashpass.tech/commit/8ebda4678202ab618fdcd4acf3bbd70fbfd6f254))


### Features

* make authenticator optional and merge profile settings ([9cb2a70](https://github.com/hashpass-tech/hashpass.tech/commit/9cb2a706b4ef8b55a2c3e8e01cb0233bd17b146c))
* **security:** protect Wallet and Contacts with authenticator verification ([bd75621](https://github.com/hashpass-tech/hashpass.tech/commit/bd75621229081343a6eb123ba1590a2146992252)), closes [#616](https://github.com/hashpass-tech/hashpass.tech/issues/616)
### Release Highlights
- make authenticator optional and merge profile settings; protect Wallet and Contacts with authenticator verification; preserve authenticator handoffs and contact drafts

### Release scope
- Compared with: `v1.9.223` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Infrastructure
- Documentation

## [1.9.223](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.222...v1.9.223) (2026-11-13)


### Bug Fixes

* **backup:** run core dumps every 3 hours and add a daily all-clear email ([3c64bf2](https://github.com/hashpass-tech/hashpass.tech/commit/3c64bf20ce1e116472c37f5256d01fa686f75844))
### Release Highlights
- run core dumps every 3 hours and add a daily all-clear email

### Release scope
- Compared with: `v1.9.222` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Documentation
- Release tooling

## [1.9.222](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.221...v1.9.222) (2026-11-09)
### Released
- skip unchanged database backup uploads

### Release scope
- Compared with: `v1.9.221` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Documentation
- Release tooling

## [1.9.221](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.220...v1.9.221) (2026-11-09)


### Bug Fixes

* **api:** align Supabase environment resolution with API host ([06eabfc](https://github.com/hashpass-tech/hashpass.tech/commit/06eabfc837281b1c873d4c8615c4f77cc14e25a8))
* **api:** route opaque event requests by API host ([60f2745](https://github.com/hashpass-tech/hashpass.tech/commit/60f2745a92e2a8547328b7243c7a386ac0c74292))
* **auth:** tighten optional consent choice spacing ([be7499a](https://github.com/hashpass-tech/hashpass.tech/commit/be7499a248c79ff41a8cc25038c7f37c79769709))
* **ci:** map infra guard to its configured AWS account ([6c0722b](https://github.com/hashpass-tech/hashpass.tech/commit/6c0722bb9cb7c6d7109d492c5ea4f1d0ba67dc10))
* **ci:** scope AWS identity checks to target environments ([8a17292](https://github.com/hashpass-tech/hashpass.tech/commit/8a17292f9ef6296ef5be381620bd834267512d98))
* **ci:** verify AWS account before deployment ([252cb20](https://github.com/hashpass-tech/hashpass.tech/commit/252cb2084331605b6bb6b0ac67956ca316ce7025))
* **mobile:** stabilize landing cards ([5b63f64](https://github.com/hashpass-tech/hashpass.tech/commit/5b63f64805700b85508390253b3a23f0351d9347)), closes [#595](https://github.com/hashpass-tech/hashpass.tech/issues/595)
### Release Highlights
- stabilize landing cards; tighten optional consent choice spacing; map infra guard to its configured AWS account; scope AWS identity checks to target environments; verify AWS account before deployment; align Supabase environment resolution with API host; route opaque event requests by API host

### Release scope
- Compared with: `v1.9.220` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.220](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.219...v1.9.220) (2026-11-09)


### Bug Fixes

* **auth:** reduce optional consent selector text size ([#597](https://github.com/hashpass-tech/hashpass.tech/issues/597)) ([f1742fd](https://github.com/hashpass-tech/hashpass.tech/commit/f1742fd38a19fec48fca5c98504da118c4373e12))
### Release Highlights
- reduce optional consent selector text size (#597)

### Release scope
- Compared with: `v1.9.219` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.219](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.218...v1.9.219) (2026-11-06)


### Bug Fixes

* **mobile:** stop metrics stream on touch ([4af068e](https://github.com/hashpass-tech/hashpass.tech/commit/4af068e36c85bad3ad738255fe7dcf1a79349da6))
* **web:** prevent Safari landing flicker ([0262ce0](https://github.com/hashpass-tech/hashpass.tech/commit/0262ce0fbfd27442b96bddbce2ab5c59db0d43e3))
### Release Highlights
- stop metrics stream on touch; prevent Safari landing flicker

### Release scope
- Compared with: `v1.9.218` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app

## [1.9.218](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.217...v1.9.218) (2026-11-05)


### Bug Fixes

* **ui:** avoid flicker on touch-capable devices ([85f2ba4](https://github.com/hashpass-tech/hashpass.tech/commit/85f2ba4a13fb7ded9096278e5dc2406b983e3ca6))
* **ui:** crossfade metric cards on touch ([d8d0bb9](https://github.com/hashpass-tech/hashpass.tech/commit/d8d0bb9a47d99e94b46350b55edc0a46c089ebfe))
* **ui:** gate feature card hover on fine pointers ([aff0844](https://github.com/hashpass-tech/hashpass.tech/commit/aff0844d140beba2a0b0609f10244e4551d026ee))
### Release Highlights
- avoid flicker on touch-capable devices; crossfade metric cards on touch; gate feature card hover on fine pointers

### Release scope
- Compared with: `v1.9.217` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.217](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.216...v1.9.217) (2026-11-03)


### Bug Fixes

* improve BSL welcome campaign video ([4cbdd42](https://github.com/hashpass-tech/hashpass.tech/commit/4cbdd429d8f7ea2b564d5a6261fd3cb1afc0beda))
### Release Highlights
- improve BSL welcome campaign video

### Release scope
- Compared with: `v1.9.216` (the previous global release tag)

### Affected products & packages
- Shared repository changes only

## [1.9.216](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.215...v1.9.216) (2026-11-03)


### Bug Fixes

* **db:** include notification visibility migration ([ee54446](https://github.com/hashpass-tech/hashpass.tech/commit/ee54446815a2fdebcc432373552762f7f9f911f6))
### Release Highlights
- include notification visibility migration

### Release scope
- Compared with: `v1.9.215` (the previous global release tag)

### Affected products & packages
- Release tooling

## [1.9.215](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.214...v1.9.215) (2026-11-03)


### Features

* add notification expiry and improve icons ([ecf2359](https://github.com/hashpass-tech/hashpass.tech/commit/ecf23593bba9e33d2e8e4e207605a364ef7c4a05))
### Release Highlights
- add notification expiry and improve icons

### Release scope
- Compared with: `v1.9.214` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations

## [1.9.214](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.213...v1.9.214) (2026-11-03)


### Features

* **admin:** add app notifications and campaign approval queue ([#587](https://github.com/hashpass-tech/hashpass.tech/issues/587)) ([185953b](https://github.com/hashpass-tech/hashpass.tech/commit/185953b657cd297a4831723f751496e9bad4a54c))
### Release Highlights
- add app notifications and campaign approval queue (#587)

### Release scope
- Compared with: `v1.9.213` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations

## [1.9.213](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.212...v1.9.213) (2026-11-02)


### Bug Fixes

* cast admin pass status enum ([d5e2264](https://github.com/hashpass-tech/hashpass.tech/commit/d5e226471ebdb2e3781d8f067b2065e8773d8575))
### Release Highlights
- cast admin pass status enum

### Release scope
- Compared with: `v1.9.212` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Release tooling

## [1.9.212](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.211...v1.9.212) (2026-11-02)


### Bug Fixes

* **db:** include pending claim and campaign migrations ([23097d4](https://github.com/hashpass-tech/hashpass.tech/commit/23097d411b2741828b5d66ab29ea14e6d6768930))
### Release Highlights
- improve claim reviews and event selection; include pending claim and campaign migrations

### Release scope
- Compared with: `v1.9.211` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling


## [1.9.211](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.210...v1.9.211) (2026-11-02)


### Bug Fixes

* route ticket claim reviews to event admins ([489255a](https://github.com/hashpass-tech/hashpass.tech/commit/489255a8a904094b6e6ebbbab468775a91a6673e))
### Release Highlights
- route ticket claim reviews to event admins

### Release scope
- Compared with: `v1.9.210` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations

## [1.9.210](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.209...v1.9.210) (2026-11-02)


### Features

* **marketing:** gate campaigns on admin approval ([ee152ef](https://github.com/hashpass-tech/hashpass.tech/commit/ee152ef622abf8d7c0f60d4008cc06ca24e4faee))
### Release Highlights
- gate campaigns on admin approval

### Release scope
- Compared with: `v1.9.209` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations

## [1.9.209](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.207...v1.9.209) (2026-11-02)


### Features

* **marketing:** prepare BSL business offer campaign ([d6e4724](https://github.com/hashpass-tech/hashpass.tech/commit/d6e4724d05119b1b28ee07a51f692d376aa4d2ce))
* separate marketing consent and polish mobile UI ([915ae16](https://github.com/hashpass-tech/hashpass.tech/commit/915ae16e19d1b2664c16e914e4c0ce74470c2867))
### Release Highlights
- separate marketing consent and polish mobile UI; prepare BSL business offer campaign

### Release scope
- Compared with: `v1.9.207` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- Database migrations
- Documentation
- Release tooling

## [1.9.208](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.207...v1.9.208) (2026-11-02)


### Features

* **marketing:** prepare BSL business offer campaign ([d6e4724](https://github.com/hashpass-tech/hashpass.tech/commit/d6e4724d05119b1b28ee07a51f692d376aa4d2ce))
### Release Highlights
- prepare BSL business offer campaign

### Release scope
- Compared with: `v1.9.207` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app

## [1.9.207](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.206...v1.9.207) (2026-11-02)


### Bug Fixes

* **mobile:** resolve pass card and notification layout ([1820b65](https://github.com/hashpass-tech/hashpass.tech/commit/1820b653ed899bdc15e067e820636aa3fb1d5565))
### Release Highlights
- resolve pass card and notification layout

### Release scope
- Compared with: `v1.9.206` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.206](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.205...v1.9.206) (2026-11-01)


### Features

* **mobile:** add dedicated ticket claim flow ([0af228e](https://github.com/hashpass-tech/hashpass.tech/commit/0af228eb6cb9840feda59f4b34e4f875d5cf13d2))
### Release Highlights
- add dedicated ticket claim flow

### Release scope
- Compared with: `v1.9.205` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.205](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.204...v1.9.205) (2026-11-01)


### Bug Fixes

* **notifications:** use mapped chat bubble icon ([43ffc58](https://github.com/hashpass-tech/hashpass.tech/commit/43ffc584317aa5a8ec8e8eebeddaef44027374a5))
### Release Highlights
- use mapped chat bubble icon

### Release scope
- Compared with: `v1.9.204` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.204](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.203...v1.9.204) (2026-11-01)
### Released
- simplify chat key feedback and inbox UI

### Release scope
- Compared with: `v1.9.203` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI

## [1.9.203](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.202...v1.9.203) (2026-11-01)
### Released
- restore chat after a lost key

### Release scope
- Compared with: `v1.9.202` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Documentation
- Release tooling

## [1.9.202](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.201...v1.9.202) (2026-11-01)
### Released
- bound serverless db connections

### Release scope
- Compared with: `v1.9.201` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.201](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.200...v1.9.201) (2026-10-31)
### Released
- secure meeting chat API and preserve key recovery

### Release scope
- Compared with: `v1.9.200` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Documentation
- Release tooling

## [1.9.200](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.199...v1.9.200) (2026-10-31)


### Bug Fixes

* preserve meeting chat profiles and keys ([f5bdbfa](https://github.com/hashpass-tech/hashpass.tech/commit/f5bdbfa28b98baef523b01c139d140af860027f0))
### Release Highlights
- preserve meeting chat profiles and keys

### Release scope
- Compared with: `v1.9.199` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Release tooling

## [1.9.199](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.198...v1.9.199) (2026-10-31)


### Bug Fixes

* route mobile data through authenticated APIs ([cdf7a81](https://github.com/hashpass-tech/hashpass.tech/commit/cdf7a815adf0f0a1a2f71388fbdfe7a2098d1925)), closes [#564](https://github.com/hashpass-tech/hashpass.tech/issues/564)
### Release Highlights
- route mobile data through authenticated APIs

### Release scope
- Compared with: `v1.9.198` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.198](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.197...v1.9.198) (2026-10-31)


### Bug Fixes

* **networking:** avoid speaker lookup 406s ([5baba51](https://github.com/hashpass-tech/hashpass.tech/commit/5baba5155443ac6cd17023d158ad3e2a6dd6f3b5))
### Release Highlights
- avoid speaker lookup 406s

### Release scope
- Compared with: `v1.9.197` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.197](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.196...v1.9.197) (2026-10-30)


### Bug Fixes

* **links:** serve artwork previews and deliver confirmation mail ([85050bf](https://github.com/hashpass-tech/hashpass.tech/commit/85050bf8cee5d9fb5a705cfe85fcdd3c3674df32))
### Release Highlights
- serve artwork previews and deliver confirmation mail

### Release scope
- Compared with: `v1.9.196` (the previous global release tag)

### Affected products & packages
- QR links API

## [1.9.196](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.195...v1.9.196) (2026-10-30)
### Released
- ship the light-theme HashPass logo with the BSL attending overlay

### Release scope
- Compared with: `v1.9.195` (the previous global release tag)

### Affected products & packages
- Club web
- Release tooling

## [1.9.195](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.194...v1.9.195) (2026-10-30)
### Released
- keep artwork previews on short-link origin

### Release scope
- Compared with: `v1.9.194` (the previous global release tag)

### Affected products & packages
- QR links API

## [1.9.194](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.192...v1.9.194) (2026-10-30)


### Features

* publish first-party attending artwork previews ([06da896](https://github.com/hashpass-tech/hashpass.tech/commit/06da896bc5a9f3ed857be94c7f0d66e93cacefe9))
### Release Highlights
- publish first-party attending artwork previews

### Release scope
- Compared with: `v1.9.192` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- QR links API
- Release tooling

## [1.9.193](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.192...v1.9.193) (2026-10-30)
### Released
- Version 1.9.193 release

### Release scope
- Compared with: `v1.9.192` (the previous global release tag)

### Affected products & packages
- Club web

## [1.9.192](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.191...v1.9.192) (2026-10-30)
### Released
- route BSL artwork share URLs to the links API

### Release scope
- Compared with: `v1.9.191` (the previous global release tag)

### Affected products & packages
- Infrastructure

## [1.9.191](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.190...v1.9.191) (2026-10-29)
### Released
- share captcha state across links API Lambda instances

### Release scope
- Compared with: `v1.9.190` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- QR links API

## [1.9.190](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.189...v1.9.190) (2026-10-29)
### Released
- show version in event artwork footer

### Release scope
- Compared with: `v1.9.189` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app

## [1.9.189](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.188...v1.9.189) (2026-10-29)


### Features

* animate landing icons and metrics ([9d440c9](https://github.com/hashpass-tech/hashpass.tech/commit/9d440c9f4b8e4ccac35d8e54c1cd8bd6909a50e1))
### Release Highlights
- animate landing icons and metrics

### Release scope
- Compared with: `v1.9.188` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.188](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.187...v1.9.188) (2026-10-29)
### Released
- route tenant footer links to Club

### Release scope
- Compared with: `v1.9.187` (the previous global release tag)

### Affected products & packages
- Club web
- Infrastructure

## [1.9.187](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.186...v1.9.187) (2026-10-29)


### Bug Fixes

* **deploy:** never publish HTML with the immutable cache header ([8d7ea7b](https://github.com/hashpass-tech/hashpass.tech/commit/8d7ea7b4f6599e2e3dc9faa8996faab5ab6d9316))
### Release Highlights
- never publish HTML with the immutable cache header

### Release scope
- Compared with: `v1.9.186` (the previous global release tag)

### Affected products & packages
- Release tooling

## [1.9.186](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.185...v1.9.186) (2026-10-29)


### Features

* **mobile:** replace landing testimonials with platform story ([02a1f9c](https://github.com/hashpass-tech/hashpass.tech/commit/02a1f9c88d85158d36a3494a21da41b8da5fed1b))
### Release Highlights
- replace landing testimonials with platform story

### Release scope
- Compared with: `v1.9.185` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.185](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.184...v1.9.185) (2026-10-29)


### Bug Fixes

* **infra:** bind migrations to deployment environments ([6a0ddfa](https://github.com/hashpass-tech/hashpass.tech/commit/6a0ddfac4c0c49d4f2160b96d5db60fe1630383b))
### Release Highlights
- bind migrations to deployment environments

### Release scope
- Compared with: `v1.9.184` (the previous global release tag)

### Affected products & packages
- Release tooling

## [1.9.184](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.183...v1.9.184) (2026-10-29)


### Bug Fixes

* **club-web:** show signed-in profile avatars ([fe0250a](https://github.com/hashpass-tech/hashpass.tech/commit/fe0250a6d33101aea24c8a1a93dbeb0787c31e08))
### Release Highlights
- show signed-in profile avatars

### Release scope
- Compared with: `v1.9.183` (the previous global release tag)

### Affected products & packages
- Club web

## [1.9.183](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.182...v1.9.183) (2026-10-29)


### Features

* **club-web:** animate attending landing ([693b5ee](https://github.com/hashpass-tech/hashpass.tech/commit/693b5ee69a9c971732e5596cd808fa15fcb6f3ce))
* **content:** add WordPress Multisite baseline ([ff10bb1](https://github.com/hashpass-tech/hashpass.tech/commit/ff10bb1b97c3120818d63836539659e11ba6475c))
### Release Highlights
- add WordPress Multisite baseline; add host-aware BSL artwork routes; animate attending landing; show host-specific attending footers; ship footer logos in tenant overlays

### Release scope
- Compared with: `v1.9.182` (the previous global release tag)

### Affected products & packages
- Club web
- Infrastructure
- Release tooling

## [1.9.182](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.181...v1.9.182) (2026-10-29)


### Bug Fixes

* **web:** share Club navigation on attending landing ([7f8d4d0](https://github.com/hashpass-tech/hashpass.tech/commit/7f8d4d029b9917b41a57b4bb061973d3098391f4))
### Release Highlights
- share Club navigation on attending landing

### Release scope
- Compared with: `v1.9.181` (the previous global release tag)

### Affected products & packages
- Club web
- Release tooling

## [1.9.181](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.180...v1.9.181) (2026-10-29)
### Released
- make duplicate release tags idempotent (#538)

### Release scope
- Compared with: `v1.9.180` (the previous global release tag)

### Affected products & packages
- Club web
- Release tooling

## [1.9.180](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.178...v1.9.180) (2026-10-29)


### Bug Fixes

* **lukas:** keep testnet CTA in the current tab ([3268100](https://github.com/hashpass-tech/hashpass.tech/commit/32681006071604c86f99f11bf774d6acb28b24f0))
* **lukas:** replace default share favicon ([f009ad4](https://github.com/hashpass-tech/hashpass.tech/commit/f009ad4b0164007434e1ba18ead74a8ec0545741))
* resolve release regressions and localized artwork ([0f43103](https://github.com/hashpass-tech/hashpass.tech/commit/0f4310328353f2bed32645735d8797ec4612b5d4))


### Features

* **club:** add personal artwork creator ([8fb7006](https://github.com/hashpass-tech/hashpass.tech/commit/8fb7006228a628a590a243fed424e411141f7380))
* **club:** refine BSL artwork template ([b784e5a](https://github.com/hashpass-tech/hashpass.tech/commit/b784e5a7e0920fb70387e404c76836a9862aed31))
* **club:** support artwork for custom events ([1c2d584](https://github.com/hashpass-tech/hashpass.tech/commit/1c2d584fa9850a1c077967579631679b3d9356ab))
* **lukas:** add localized testnet CTA ([19410c9](https://github.com/hashpass-tech/hashpass.tech/commit/19410c9a301731006ba71901f51f3f64ab26567d))
### Release Highlights
- support artwork for custom events; refine attendance artwork themes; refine BSL artwork template; add personal artwork creator; add localized testnet CTA; keep local attendance links local; resolve release regressions and localized artwork; keep testnet CTA in the current tab; replace default share favicon

### Release scope
- Compared with: `v1.9.178` (the previous global release tag)

### Affected products & packages
- Club web
- QR links API
- Release tooling

## [1.9.179](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.178...v1.9.179) (2026-10-29)


### Bug Fixes

* **lukas:** keep testnet CTA in the current tab ([3268100](https://github.com/hashpass-tech/hashpass.tech/commit/32681006071604c86f99f11bf774d6acb28b24f0))
* **lukas:** replace default share favicon ([f009ad4](https://github.com/hashpass-tech/hashpass.tech/commit/f009ad4b0164007434e1ba18ead74a8ec0545741))
* resolve release regressions and localized artwork ([0f43103](https://github.com/hashpass-tech/hashpass.tech/commit/0f4310328353f2bed32645735d8797ec4612b5d4))


### Features

* **club:** add personal artwork creator ([8fb7006](https://github.com/hashpass-tech/hashpass.tech/commit/8fb7006228a628a590a243fed424e411141f7380))
* **club:** refine BSL artwork template ([b784e5a](https://github.com/hashpass-tech/hashpass.tech/commit/b784e5a7e0920fb70387e404c76836a9862aed31))
* **lukas:** add localized testnet CTA ([19410c9](https://github.com/hashpass-tech/hashpass.tech/commit/19410c9a301731006ba71901f51f3f64ab26567d))
### Release Highlights
- refine BSL artwork template; add personal artwork creator; add localized testnet CTA; resolve release regressions and localized artwork; keep testnet CTA in the current tab; replace default share favicon

### Release scope
- Compared with: `v1.9.178` (the previous global release tag)

### Affected products & packages
- Shared repository changes only

## [1.9.178](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.177...v1.9.178) (2026-10-29)


### Bug Fixes

* **lukas:** keep testnet CTA in the current tab ([3268100](https://github.com/hashpass-tech/hashpass.tech/commit/32681006071604c86f99f11bf774d6acb28b24f0))
* **lukas:** replace default share favicon ([f009ad4](https://github.com/hashpass-tech/hashpass.tech/commit/f009ad4b0164007434e1ba18ead74a8ec0545741))


### Features

* **lukas:** add localized testnet CTA ([19410c9](https://github.com/hashpass-tech/hashpass.tech/commit/19410c9a301731006ba71901f51f3f64ab26567d))
### Release Highlights
- add localized testnet CTA; keep testnet CTA in the current tab; replace default share favicon

### Release scope
- Compared with: `v1.9.177` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- QR links API
- Shared UI
- Database migrations
- Infrastructure
- Release tooling

## [1.9.177](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.176...v1.9.177) (2026-10-29)


### Bug Fixes

* improve Lukas mobile scroll and cover Plane pages ([35399ca](https://github.com/hashpass-tech/hashpass.tech/commit/35399ca014afddf978d592106cefc5cf90701034))
* **mobile:** isolate Metro cache per worktree ([#528](https://github.com/hashpass-tech/hashpass.tech/issues/528)) ([a73c340](https://github.com/hashpass-tech/hashpass.tech/commit/a73c34076cc7e87d7ec657f5299fc6bd7beef0cf))


### Features

* **lukas:** gate claims with a knowledge quiz ([7b200d4](https://github.com/hashpass-tech/hashpass.tech/commit/7b200d4b9653d0396c2007560117a905449470e7))
* **lukas:** improve SEO and social previews ([f88aa48](https://github.com/hashpass-tech/hashpass.tech/commit/f88aa48c81056028ceefce90fae8aaf2e117070f))
### Release Highlights
- gate claims with a knowledge quiz; improve SEO and social previews; improve Lukas mobile scroll and cover Plane pages; isolate Metro cache per worktree (#528)

### Release scope
- Compared with: `v1.9.176` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- Infrastructure
- Self-hosted operations
- Release tooling

## [1.9.176](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.174...v1.9.176) (2026-10-29)


### Features

* **lukas:** gate claims with a knowledge quiz ([7b200d4](https://github.com/hashpass-tech/hashpass.tech/commit/7b200d4b9653d0396c2007560117a905449470e7))
* **lukas:** improve SEO and social previews ([f88aa48](https://github.com/hashpass-tech/hashpass.tech/commit/f88aa48c81056028ceefce90fae8aaf2e117070f))
### Release Highlights
- gate claims with a knowledge quiz; improve SEO and social previews

### Release scope
- Compared with: `v1.9.174` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Release tooling

## [1.9.175](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.174...v1.9.175) (2026-10-29)


### Features

* **lukas:** improve SEO and social previews ([f88aa48](https://github.com/hashpass-tech/hashpass.tech/commit/f88aa48c81056028ceefce90fae8aaf2e117070f))
### Release Highlights
- improve SEO and social previews

### Release scope
- Compared with: `v1.9.174` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Release tooling

## [1.9.174](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.173...v1.9.174) (2026-10-29)


### Bug Fixes

* **campaign:** match BSL media and captions to locale ([430e8a9](https://github.com/hashpass-tech/hashpass.tech/commit/430e8a9a26e698b37c8a74e6ab38f9b986d84331))
* **i18n:** compile LUKAS FAQ catalog messages ([187c857](https://github.com/hashpass-tech/hashpass.tech/commit/187c85759da05d1f26392ed1f71f8051ac9ace56))
* **lukas:** keep footer columns responsive ([aa76e17](https://github.com/hashpass-tech/hashpass.tech/commit/aa76e172feb68ba036c82744df6e637773c044f0))
* **lukas:** polish landing icons and merchant form ([df58c23](https://github.com/hashpass-tech/hashpass.tech/commit/df58c235ac6f58ab533b533c5afdc18c7e02ef92))
* **mobile:** let web hamburger receive taps ([a8c063f](https://github.com/hashpass-tech/hashpass.tech/commit/a8c063f5ce190bad0710dfc2328e3317f06e9a54))
* **mobile:** recover stale dashboard drawer open state ([0ded9fe](https://github.com/hashpass-tech/hashpass.tech/commit/0ded9feddab6a8b8b711d74d062484a069d86f27))
* **mobile:** restore dashboard menu hit target ([7aebc92](https://github.com/hashpass-tech/hashpass.tech/commit/7aebc92bbbde38ee27cc88f5cf7a42e3c878b683))
* **mobile:** sync drawer navigation open action ([0fac05a](https://github.com/hashpass-tech/hashpass.tech/commit/0fac05a4868362d6af58300730a836f4703749d3))
* **tools:** typecheck video-studio against its own tsconfig ([bc5b445](https://github.com/hashpass-tech/hashpass.tech/commit/bc5b44552c87a95a07ed4ae37c72cf5fd5c668de))
* **ui:** use style pointer events on web ([c255e98](https://github.com/hashpass-tech/hashpass.tech/commit/c255e9816034dfb3c2c7600db0d519d4b56d141c))
* **video-studio:** generate and validate welcome narration in the publish workflow ([e3d7876](https://github.com/hashpass-tech/hashpass.tech/commit/e3d787655df5c31d9945a9cd54a28656e0eeb67b))
* **video:** prepare BSL assets before rendering ([8425868](https://github.com/hashpass-tech/hashpass.tech/commit/84258689eedbc6b6f4e82793dd3cf153a0fe444e))


### Features

* **lukas:** add interactive reward journey ([6e170ab](https://github.com/hashpass-tech/hashpass.tech/commit/6e170ab4457bc911505d3d4ee264f81d7edfd9f0))
* **lukas:** real 3D LKS coin, animated icons, consistent landing UI ([ce11df3](https://github.com/hashpass-tech/hashpass.tech/commit/ce11df3dc9a41dd97e19879bb95aa8433019508a)), closes [#514](https://github.com/hashpass-tech/hashpass.tech/issues/514)
* **mobile:** make agenda card titles the primary read ([473c570](https://github.com/hashpass-tech/hashpass.tech/commit/473c570862bbc8635fb7221256c159c9073770e3)), closes [#519](https://github.com/hashpass-tech/hashpass.tech/issues/519)
* **mobile:** match the on-agenda check and bookmark chips, expand on hover or tap ([6fbab65](https://github.com/hashpass-tech/hashpass.tech/commit/6fbab65d2b340f26714936c8afd71841917cd8ad)), closes [#519](https://github.com/hashpass-tech/hashpass.tech/issues/519)
* **mobile:** polish agenda session cards ([76309fa](https://github.com/hashpass-tech/hashpass.tech/commit/76309fadbe237fc731e56d8d32f248bf3385e5d9)), closes [#518](https://github.com/hashpass-tech/hashpass.tech/issues/518)
* **mobile:** shared StatusPill, top-right agenda badges and session bookmarks ([447f1a6](https://github.com/hashpass-tech/hashpass.tech/commit/447f1a6763f5475e42165a3a9ef2b11e4050fd76)), closes [#519](https://github.com/hashpass-tech/hashpass.tech/issues/519)
* **mobile:** workshop agenda type, tinted dot-free badges and filter polish ([7dd8d51](https://github.com/hashpass-tech/hashpass.tech/commit/7dd8d510ece4fb6c360e35185b85f6cb1f27fa43)), closes [#519](https://github.com/hashpass-tech/hashpass.tech/issues/519)
* **tools:** colour-coded, aligned per-process logs in dev:all ([5d78f5e](https://github.com/hashpass-tech/hashpass.tech/commit/5d78f5ec845aa537c1236e22b98383d231045b0d)), closes [#517](https://github.com/hashpass-tech/hashpass.tech/issues/517)
### Release Highlights
- match the on-agenda check and bookmark chips, expand on hover or tap; workshop agenda type, tinted dot-free badges and filter polish; make agenda card titles the primary read; add interactive reward journey; shared StatusPill, top-right agenda badges and session bookmarks; open Lukas landing in dev browser; add Lukas landing live reload; add localized Lukas explainer videos; polish agenda session cards; colour-coded, aligned per-process logs in dev:all; real 3D LKS coin, animated icons, consistent landing UI; keep footer columns responsive; polish landing icons and merchant form; stabilize Lukas dev export startup; reset Lukas video poster after playback; let web hamburger receive taps; sync drawer navigation open action; use style pointer events on web; restore dashboard menu hit target; recover stale dashboard drawer open state; match BSL media and captions to locale; prepare BSL assets before rendering; compile LUKAS FAQ catalog messages; generate and validate welcome narration in the publish workflow; typecheck video-studio against its own tsconfig

### Release scope
- Compared with: `v1.9.173` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI
- Database migrations
- Infrastructure
- Release tooling

## [1.9.173](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.172...v1.9.173) (2026-10-28)


### Bug Fixes

* **campaign:** match BSL media and captions to locale ([430e8a9](https://github.com/hashpass-tech/hashpass.tech/commit/430e8a9a26e698b37c8a74e6ab38f9b986d84331))
* **i18n:** compile LUKAS FAQ catalog messages ([187c857](https://github.com/hashpass-tech/hashpass.tech/commit/187c85759da05d1f26392ed1f71f8051ac9ace56))
* **mobile:** recover stale dashboard drawer open state ([0ded9fe](https://github.com/hashpass-tech/hashpass.tech/commit/0ded9feddab6a8b8b711d74d062484a069d86f27))
* **tools:** typecheck video-studio against its own tsconfig ([bc5b445](https://github.com/hashpass-tech/hashpass.tech/commit/bc5b44552c87a95a07ed4ae37c72cf5fd5c668de))
* **video-studio:** generate and validate welcome narration in the publish workflow ([e3d7876](https://github.com/hashpass-tech/hashpass.tech/commit/e3d787655df5c31d9945a9cd54a28656e0eeb67b))
* **video:** prepare BSL assets before rendering ([8425868](https://github.com/hashpass-tech/hashpass.tech/commit/84258689eedbc6b6f4e82793dd3cf153a0fe444e))


### Features

* **lukas:** real 3D LKS coin, animated icons, consistent landing UI ([ce11df3](https://github.com/hashpass-tech/hashpass.tech/commit/ce11df3dc9a41dd97e19879bb95aa8433019508a)), closes [#514](https://github.com/hashpass-tech/hashpass.tech/issues/514)
### Release Highlights
- real 3D LKS coin, animated icons, consistent landing UI; recover stale dashboard drawer open state; match BSL media and captions to locale; prepare BSL assets before rendering; compile LUKAS FAQ catalog messages; generate and validate welcome narration in the publish workflow; typecheck video-studio against its own tsconfig

### Release scope
- Compared with: `v1.9.172` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.172](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.171...v1.9.172) (2026-10-28)


### Bug Fixes

* **tools:** typecheck video-studio against its own tsconfig ([bc5b445](https://github.com/hashpass-tech/hashpass.tech/commit/bc5b44552c87a95a07ed4ae37c72cf5fd5c668de))


### Features

* **lukas:** real 3D LKS coin, animated icons, consistent landing UI ([ce11df3](https://github.com/hashpass-tech/hashpass.tech/commit/ce11df3dc9a41dd97e19879bb95aa8433019508a)), closes [#514](https://github.com/hashpass-tech/hashpass.tech/issues/514)
### Release Highlights
- add narrated, locale-aware BSL Bogotá campaign; compile LUKAS FAQ catalogs without warnings; refresh the LUKAS landing with shared UI primitives

### Release scope
- Compared with: `v1.9.171` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI
- Infrastructure
- Release tooling


## [1.9.171](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.168...v1.9.171) (2026-10-28)


### Bug Fixes

* **api:** route Companion origins to their own Supabase profile ([45d024f](https://github.com/hashpass-tech/hashpass.tech/commit/45d024f08574b487dfd346c55e3d3e554d3e3568))
* clear stale mobile links before BSL builds ([023a1dc](https://github.com/hashpass-tech/hashpass.tech/commit/023a1dc660c79a2f45ce119a9a79e68a2b45853a))
* **tools:** follow type-only import chains in typecheck-changed sandbox ([4698492](https://github.com/hashpass-tech/hashpass.tech/commit/4698492ece7b50e302923a795a57e168550512f5))
* **web:** keep local campaign and API requests local ([6dabd1f](https://github.com/hashpass-tech/hashpass.tech/commit/6dabd1f568c77e993428a02c533e96e8bf21dd5e))


### Features

* **companion:** continue with HASHPASS ID or email from the guest card ([0b7582e](https://github.com/hashpass-tech/hashpass.tech/commit/0b7582e77a1e99e50c0be1467e658dc202b05d22))
* **companion:** email a confirmation code and link right after first setup ([d78aca5](https://github.com/hashpass-tech/hashpass.tech/commit/d78aca557f40e9e3f676ad62a41266505a811fb2))
* **companion:** explain the optional HASHPASS ID upgrade on the account page ([60b9da8](https://github.com/hashpass-tech/hashpass.tech/commit/60b9da82625d3e4c00a74537109919f943738da4))
* **companion:** show inbox only when connected, add profile picture and account page ([28a501e](https://github.com/hashpass-tech/hashpass.tech/commit/28a501ed0ff346bc919d872061686d49a347c189))
* **lukas:** redesign responsive landing ([028086f](https://github.com/hashpass-tech/hashpass.tech/commit/028086f4a62de0860a6cd32f1d73492d919a86ed))
* **video:** add scheduled BSL Bogota campaign films ([8c1dcf2](https://github.com/hashpass-tech/hashpass.tech/commit/8c1dcf23a20b2b879fea5f646cff9ee8713c4ca7))
### Release Highlights
- redesign responsive landing; add scheduled BSL Bogota campaign films; ship live Mission Control metrics and dashboard; improve Lukas landing responsiveness; upgrade LUKAS landing experience; speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; keep local campaign and API requests local; clear stale mobile links before BSL builds; address mission control review findings; recover releases when push events are skipped; reconcile cached pnpm links in CI; prevent skipped production release automation; centralize mobile API CORS handling; resolve meeting and Lukas review findings; stabilize meeting entitlements and coffee access; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging

### Release scope
- Compared with: `v1.9.168` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Infrastructure
- Self-hosted operations
- Release tooling

## [1.9.170](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.168...v1.9.170) (2026-10-28)


### Bug Fixes

* **api:** route Companion origins to their own Supabase profile ([45d024f](https://github.com/hashpass-tech/hashpass.tech/commit/45d024f08574b487dfd346c55e3d3e554d3e3568))
* **tools:** follow type-only import chains in typecheck-changed sandbox ([4698492](https://github.com/hashpass-tech/hashpass.tech/commit/4698492ece7b50e302923a795a57e168550512f5))


### Features

* **companion:** continue with HASHPASS ID or email from the guest card ([0b7582e](https://github.com/hashpass-tech/hashpass.tech/commit/0b7582e77a1e99e50c0be1467e658dc202b05d22))
* **companion:** email a confirmation code and link right after first setup ([d78aca5](https://github.com/hashpass-tech/hashpass.tech/commit/d78aca557f40e9e3f676ad62a41266505a811fb2))
* **companion:** explain the optional HASHPASS ID upgrade on the account page ([60b9da8](https://github.com/hashpass-tech/hashpass.tech/commit/60b9da82625d3e4c00a74537109919f943738da4))
* **companion:** show inbox only when connected, add profile picture and account page ([28a501e](https://github.com/hashpass-tech/hashpass.tech/commit/28a501ed0ff346bc919d872061686d49a347c189))
* **video:** add scheduled BSL Bogota campaign films ([8c1dcf2](https://github.com/hashpass-tech/hashpass.tech/commit/8c1dcf23a20b2b879fea5f646cff9ee8713c4ca7))
### Release Highlights
- add scheduled BSL Bogota campaign films; ship live Mission Control metrics and dashboard; improve Lukas landing responsiveness; upgrade LUKAS landing experience; speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; address mission control review findings; recover releases when push events are skipped; reconcile cached pnpm links in CI; prevent skipped production release automation; centralize mobile API CORS handling; resolve meeting and Lukas review findings; stabilize meeting entitlements and coffee access; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging

### Release scope
- Compared with: `v1.9.168` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Self-hosted operations
- Release tooling

## [1.9.169](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.168...v1.9.169) (2026-10-28)


### Bug Fixes

* **api:** route Companion origins to their own Supabase profile ([45d024f](https://github.com/hashpass-tech/hashpass.tech/commit/45d024f08574b487dfd346c55e3d3e554d3e3568))
* **tools:** follow type-only import chains in typecheck-changed sandbox ([4698492](https://github.com/hashpass-tech/hashpass.tech/commit/4698492ece7b50e302923a795a57e168550512f5))


### Features

* **companion:** continue with HASHPASS ID or email from the guest card ([0b7582e](https://github.com/hashpass-tech/hashpass.tech/commit/0b7582e77a1e99e50c0be1467e658dc202b05d22))
* **companion:** email a confirmation code and link right after first setup ([d78aca5](https://github.com/hashpass-tech/hashpass.tech/commit/d78aca557f40e9e3f676ad62a41266505a811fb2))
* **companion:** explain the optional HASHPASS ID upgrade on the account page ([60b9da8](https://github.com/hashpass-tech/hashpass.tech/commit/60b9da82625d3e4c00a74537109919f943738da4))
* **companion:** show inbox only when connected, add profile picture and account page ([28a501e](https://github.com/hashpass-tech/hashpass.tech/commit/28a501ed0ff346bc919d872061686d49a347c189))
### Release Highlights
- ship live Mission Control metrics and dashboard; improve Lukas landing responsiveness; upgrade LUKAS landing experience; speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; prevent skipped production release automation; centralize mobile API CORS handling; resolve meeting and Lukas review findings; stabilize meeting entitlements and coffee access; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging

### Release scope
- Compared with: `v1.9.168` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Self-hosted operations
- Release tooling

## [1.9.168](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.166...v1.9.168) (2026-10-28)


### Bug Fixes

* **api:** route Companion origins to their own Supabase profile ([45d024f](https://github.com/hashpass-tech/hashpass.tech/commit/45d024f08574b487dfd346c55e3d3e554d3e3568))
* **tools:** follow type-only import chains in typecheck-changed sandbox ([4698492](https://github.com/hashpass-tech/hashpass.tech/commit/4698492ece7b50e302923a795a57e168550512f5))


### Features

* **companion:** continue with HASHPASS ID or email from the guest card ([0b7582e](https://github.com/hashpass-tech/hashpass.tech/commit/0b7582e77a1e99e50c0be1467e658dc202b05d22))
* **companion:** email a confirmation code and link right after first setup ([d78aca5](https://github.com/hashpass-tech/hashpass.tech/commit/d78aca557f40e9e3f676ad62a41266505a811fb2))
* **companion:** explain the optional HASHPASS ID upgrade on the account page ([60b9da8](https://github.com/hashpass-tech/hashpass.tech/commit/60b9da82625d3e4c00a74537109919f943738da4))
* **companion:** show inbox only when connected, add profile picture and account page ([28a501e](https://github.com/hashpass-tech/hashpass.tech/commit/28a501ed0ff346bc919d872061686d49a347c189))
### Release Highlights
- upgrade LUKAS landing experience; speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; stabilize meeting entitlements and coffee access; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging

### Release scope
- Compared with: `v1.9.166` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI
- Database migrations
- Infrastructure
- Documentation
- Release tooling

## [1.9.167](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.166...v1.9.167) (2026-10-28)


### Bug Fixes

* **api:** route Companion origins to their own Supabase profile ([45d024f](https://github.com/hashpass-tech/hashpass.tech/commit/45d024f08574b487dfd346c55e3d3e554d3e3568))
* **tools:** follow type-only import chains in typecheck-changed sandbox ([4698492](https://github.com/hashpass-tech/hashpass.tech/commit/4698492ece7b50e302923a795a57e168550512f5))


### Features

* **companion:** continue with HASHPASS ID or email from the guest card ([0b7582e](https://github.com/hashpass-tech/hashpass.tech/commit/0b7582e77a1e99e50c0be1467e658dc202b05d22))
* **companion:** email a confirmation code and link right after first setup ([d78aca5](https://github.com/hashpass-tech/hashpass.tech/commit/d78aca557f40e9e3f676ad62a41266505a811fb2))
* **companion:** explain the optional HASHPASS ID upgrade on the account page ([60b9da8](https://github.com/hashpass-tech/hashpass.tech/commit/60b9da82625d3e4c00a74537109919f943738da4))
* **companion:** show inbox only when connected, add profile picture and account page ([28a501e](https://github.com/hashpass-tech/hashpass.tech/commit/28a501ed0ff346bc919d872061686d49a347c189))
### Release Highlights
- speed-style meeting requests with mutual agenda blocking; explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; follow type-only import chains in typecheck-changed sandbox; address release review findings; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging

### Release scope
- Compared with: `v1.9.166` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI
- Database migrations
- Documentation
- Release tooling

## [1.9.166](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.165...v1.9.166) (2026-10-27)


### Bug Fixes

* **api:** route Companion origins to their own Supabase profile ([45d024f](https://github.com/hashpass-tech/hashpass.tech/commit/45d024f08574b487dfd346c55e3d3e554d3e3568))


### Features

* **companion:** continue with HASHPASS ID or email from the guest card ([0b7582e](https://github.com/hashpass-tech/hashpass.tech/commit/0b7582e77a1e99e50c0be1467e658dc202b05d22))
* **companion:** email a confirmation code and link right after first setup ([d78aca5](https://github.com/hashpass-tech/hashpass.tech/commit/d78aca557f40e9e3f676ad62a41266505a811fb2))
* **companion:** explain the optional HASHPASS ID upgrade on the account page ([60b9da8](https://github.com/hashpass-tech/hashpass.tech/commit/60b9da82625d3e4c00a74537109919f943738da4))
* **companion:** show inbox only when connected, add profile picture and account page ([28a501e](https://github.com/hashpass-tech/hashpass.tech/commit/28a501ed0ff346bc919d872061686d49a347c189))
### Release Highlights
- explain the optional HASHPASS ID upgrade on the account page; email a confirmation code and link right after first setup; show inbox only when connected, add profile picture and account page; continue with HASHPASS ID or email from the guest card; harden native mobile UI and camera flow; route Companion origins to their own Supabase profile; prevent production ahead of staging

### Release scope
- Compared with: `v1.9.165` (the previous global release tag)

### Affected products & packages
- Companion
- Mobile app
- Documentation
- Release tooling

## [1.9.165](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.164...v1.9.165) (2026-10-27)


### Features

* **companion:** closing first setup shows the public landing, not the dashboard ([5e5f176](https://github.com/hashpass-tech/hashpass.tech/commit/5e5f176e6ec60e282d66c5b1f92b8f6f4bfabfc4))
### Release Highlights
- closing first setup shows the public landing, not the dashboard

### Release scope
- Compared with: `v1.9.164` (the previous global release tag)

### Affected products & packages
- Companion

## [1.9.164](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.163...v1.9.164) (2026-10-27)


### Features

* **companion:** provision production site and trust its origin ([bc06698](https://github.com/hashpass-tech/hashpass.tech/commit/bc06698f3232cd8c5825e0d5c64c6be8563bd6bc))
### Release Highlights
- provision production site and trust its origin

### Release scope
- Compared with: `v1.9.163` (the previous global release tag)

### Affected products & packages
- Companion
- Mobile app
- Infrastructure
- Documentation

## [1.9.163](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.162...v1.9.163) (2026-10-27)


### Bug Fixes

* **companion:** reuse the shared FormField and keep the memory draft on failure ([c1d466a](https://github.com/hashpass-tech/hashpass.tech/commit/c1d466afdcd55a9f0665b9b7b5d73361096866f7))


### Features

* **status:** make the status page private behind HASHPASS sign-in and fix its mobile layout ([f1c1e13](https://github.com/hashpass-tech/hashpass.tech/commit/f1c1e1320e6941964e0e4686a43574df578b8d53))
### Release Highlights
- connect dashboard auth flow; make the status page private behind HASHPASS sign-in and fix its mobile layout; add local agent control plane; reuse the shared FormField and keep the memory draft on failure

### Release scope
- Compared with: `v1.9.162` (the previous global release tag)

### Affected products & packages
- Companion
- Self-hosted operations
- Release tooling

## [1.9.162](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.161...v1.9.162) (2026-10-27)


### Features

* **plane:** publish generated pages through the page account ([c432b78](https://github.com/hashpass-tech/hashpass.tech/commit/c432b78539534298f125e7d9522f243e42013718))
* **plane:** replace page bodies in place and publish the visual command center ([509db5a](https://github.com/hashpass-tech/hashpass.tech/commit/509db5af053f038852dbbdaea1db3ae4b576ca54))
* **status:** publish the command center at work.hashpass.tech/status ([e44a6d6](https://github.com/hashpass-tech/hashpass.tech/commit/e44a6d6fdeefb53bbcb6b49bee49e31b11153de1))
### Release Highlights
- publish the command center at work.hashpass.tech/status; replace page bodies in place and publish the visual command center; publish generated pages through the page account; add local SMA companion memory

### Release scope
- Compared with: `v1.9.161` (the previous global release tag)

### Affected products & packages
- Companion
- Self-hosted operations
- Release tooling

## [1.9.161](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.160...v1.9.161) (2026-10-27)


### Features

* **mcp:** serve Plane page tool from the gateway via a service account ([b20bcba](https://github.com/hashpass-tech/hashpass.tech/commit/b20bcba9e5ef5d342913beddaff2215c2cb8994f))
### Release Highlights
- serve Plane page tool from the gateway via a service account

### Release scope
- Compared with: `v1.9.160` (the previous global release tag)

### Affected products & packages
- Self-hosted operations

## [1.9.160](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.158...v1.9.160) (2026-10-27)


### Bug Fixes

* **mcp:** bridge modern discovery to legacy Plane ([beae037](https://github.com/hashpass-tech/hashpass.tech/commit/beae0378ebb87ac0575a95905db83121951eb480))


### Features

* **companion:** en/es/ja, shared settings, narrated intro film and landing polish ([bad2ef3](https://github.com/hashpass-tech/hashpass.tech/commit/bad2ef364ee718efff5d72cc64295df63261b7ea))
* **ui:** shared settings menu and model for Club, Companion and mobile ([20f8cd6](https://github.com/hashpass-tech/hashpass.tech/commit/20f8cd6501cfcdeb667ba14c1913165f8f60307e))
### Release Highlights
- en/es/ja, shared settings, narrated intro film and landing polish; shared settings menu and model for Club, Companion and mobile; bridge modern discovery to legacy Plane

### Release scope
- Compared with: `v1.9.158` (the previous global release tag)

### Affected products & packages
- Club web
- Companion
- Shared UI
- Release tooling

## [1.9.159](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.158...v1.9.159) (2026-10-27)


### Bug Fixes

* **mcp:** bridge modern discovery to legacy Plane ([beae037](https://github.com/hashpass-tech/hashpass.tech/commit/beae0378ebb87ac0575a95905db83121951eb480))


### Features

* **companion:** en/es/ja, shared settings, narrated intro film and landing polish ([bad2ef3](https://github.com/hashpass-tech/hashpass.tech/commit/bad2ef364ee718efff5d72cc64295df63261b7ea))
* **ui:** shared settings menu and model for Club, Companion and mobile ([20f8cd6](https://github.com/hashpass-tech/hashpass.tech/commit/20f8cd6501cfcdeb667ba14c1913165f8f60307e))
### Release Highlights
- en/es/ja, shared settings, narrated intro film and landing polish; shared settings menu and model for Club, Companion and mobile; bridge modern discovery to legacy Plane

### Release scope
- Compared with: `v1.9.158` (the previous global release tag)

### Affected products & packages
- Club web
- Companion
- Shared UI
- Release tooling

## [1.9.158](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.157...v1.9.158) (2026-10-27)
### Released
- Version 1.9.158 release

### Release scope
- Compared with: `v1.9.157` (the previous global release tag)

### Affected products & packages
- Documentation
- Release tooling

## [1.9.157](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.156...v1.9.157) (2026-10-27)


### Bug Fixes

* **plane:** correct workspace slug to 'plane' and release plugin v1.0.4 ([e7ab796](https://github.com/hashpass-tech/hashpass.tech/commit/e7ab7965fabd2ce71898a84238d41f70bb6db525))


### Features

* **companion:** verify Muse Spark and Voice Transcribe access, document exemplars ([d16e731](https://github.com/hashpass-tech/hashpass.tech/commit/d16e73141691dcaaedfa421323b4a2ed6b14b4d0)), closes [#457](https://github.com/hashpass-tech/hashpass.tech/issues/457)
### Release Highlights
- verify Muse Spark and Voice Transcribe access, document exemplars; correct workspace slug to 'plane' and release plugin v1.0.4

### Release scope
- Compared with: `v1.9.156` (the previous global release tag)

### Affected products & packages
- Self-hosted operations
- Release tooling

## [1.9.156](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.155...v1.9.156) (2026-10-27)
### Released
- Version 1.9.156 release

### Release scope
- Compared with: `v1.9.155` (the previous global release tag)

### Affected products & packages
- Shared repository changes only

## [1.9.155](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.154...v1.9.155) (2026-10-26)


### Bug Fixes

* **mcp:** accept standard OIDC identity claims ([7555aa3](https://github.com/hashpass-tech/hashpass.tech/commit/7555aa3935b2683277955d83d619486ebe7b7520))


### Features

* **db-backups:** explain freshness alerts in plain language ([5594d1a](https://github.com/hashpass-tech/hashpass.tech/commit/5594d1a666e0ef83d43eb7609fe8ac6a3d2328f0))
### Release Highlights
- explain freshness alerts in plain language; accept standard OIDC identity claims

### Release scope
- Compared with: `v1.9.154` (the previous global release tag)

### Affected products & packages
- Infrastructure

## [1.9.154](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.153...v1.9.154) (2026-10-26)
### Released
- stop icon flicker during 3D pass tilt; emit trailing-slash login and consent URLs so the signed OAuth query survives

### Release scope
- Compared with: `v1.9.153` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation

## [1.9.153](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.152...v1.9.153) (2026-10-26)
### Released
- harden authorization handoff

### Release scope
- Compared with: `v1.9.152` (the previous global release tag)

### Affected products & packages
- Mobile app
- Self-hosted operations

## [1.9.152](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.151...v1.9.152) (2026-10-26)


### Bug Fixes

* **companion:** keep confirmation secrets out of model turns ([0be15a4](https://github.com/hashpass-tech/hashpass.tech/commit/0be15a4608bcdcff95e8b411e1bcf1d8320af67f))


### Features

* **companion:** define safe action contracts ([f05be46](https://github.com/hashpass-tech/hashpass.tech/commit/f05be46fe658131c37857b12d9070cf323f4c3f7))
* **doorready:** add evidence-based capsule reconciliation ([cd7e459](https://github.com/hashpass-tech/hashpass.tech/commit/cd7e4593cd8cb563da27995d6ce0caf8a6a488a4))
### Release Highlights
- define safe action contracts; add evidence-based capsule reconciliation; keep confirmation secrets out of model turns; clear filled fields and stop mutating previous evidence

### Release scope
- Compared with: `v1.9.151` (the previous global release tag)

### Affected products & packages
- Club web
- Documentation

## [1.9.151](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.150...v1.9.151) (2026-10-26)
### Released
- derive BSL Colombia sync profile from branch, not job-level matrix if

### Release scope
- Compared with: `v1.9.150` (the previous global release tag)

### Affected products & packages
- Release tooling

## [1.9.150](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.149...v1.9.150) (2026-10-26)
### Released
- die-cut perforation and robust web camera permissions; universal ticket QR scanning with one-owner claims and misuse reports; annotate scanner camera mount error parameter; pair solid fills with on-fill tokens to fix dark-mode upgrade button contrast

### Release scope
- Compared with: `v1.9.149` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI
- Database migrations
- Documentation
- Release tooling

## [1.9.149](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.147...v1.9.149) (2026-10-26)
### Released
- add pass lifecycle and event chat workflows; reuse shared wallet action buttons; use shared reaction controls; retain ticket QR proof on resubmission; preserve automatic pass QR issuance; harden external ticket claims; bind pass QR issuance to owner and recover failed transfer emails; prevent duplicate pass entitlements; harden public pass transfers

### Release scope
- Compared with: `v1.9.147` (the previous global release tag)

### Affected products & packages
- Mobile app
- QR links API
- Auth
- Database migrations
- Documentation
- Release tooling

## [1.9.148](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.147...v1.9.148) (2026-10-25)
### Released
- add pass lifecycle and event chat workflows

### Release scope
- Compared with: `v1.9.147` (the previous global release tag)

### Affected products & packages
- Mobile app
- QR links API
- Auth
- Database migrations
- Documentation
- Release tooling

## [1.9.147](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.146...v1.9.147) (2026-10-25)


### Bug Fixes

* quiet networking telemetry logs ([98934f2](https://github.com/hashpass-tech/hashpass.tech/commit/98934f2c46f8d8849781047fe38eaa8441ad372a))


### Features

* refine event card room actions ([9b1ea2f](https://github.com/hashpass-tech/hashpass.tech/commit/9b1ea2fd7288aeabb3f2dc10a9929fec2be6b49e))
### Release Highlights
- refine event card badges; add spacious event grid cards; reveal bookmark labels on hover; refine event card room actions; quiet networking telemetry logs

### Release scope
- Compared with: `v1.9.146` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI

## [1.9.146](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.145...v1.9.146) (2026-10-25)


### Bug Fixes

* keep QR ticket scans read only ([8793548](https://github.com/hashpass-tech/hashpass.tech/commit/87935484ec2358da0079bfb1ba47380592069a41))
### Release Highlights
- keep QR ticket scans read only

### Release scope
- Compared with: `v1.9.145` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.145](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.144...v1.9.145) (2026-10-25)
### Released
- harden QR camera permission flow

### Release scope
- Compared with: `v1.9.144` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI

## [1.9.144](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.143...v1.9.144) (2026-10-25)


### Bug Fixes

* **db:** register wallet migrations for core production ([17df77d](https://github.com/hashpass-tech/hashpass.tech/commit/17df77d725d139a22794faa50061ecc3e0b57134))
* **docs:** use valid wallet source link ([5a47c35](https://github.com/hashpass-tech/hashpass.tech/commit/5a47c352d9c0e2e2d8708edcb77934fe75bcb59c))
* **ui:** use shared passive status token ([89c2878](https://github.com/hashpass-tech/hashpass.tech/commit/89c28789de3cd124032a78aeaca9494a89f0e60d))
* **wallet:** address PR review findings on the gate, recovery and PIN change ([98fb5c1](https://github.com/hashpass-tech/hashpass.tech/commit/98fb5c12d686bdd803fe3d7704554c11e733d09e))
* **wallet:** explicit parameter types for the isolated changed-file typecheck ([bb4d8dd](https://github.com/hashpass-tech/hashpass.tech/commit/bb4d8dd54e276692fe6c7c7bbc8691b6a60da1ec))
* **wallet:** use shared design tokens instead of literal radii and colors ([a9a27cb](https://github.com/hashpass-tech/hashpass.tech/commit/a9a27cb3a6a6c2ab9c3856af4dd19d07920dc082)), closes [#436](https://github.com/hashpass-tech/hashpass.tech/issues/436)


### Features

* **wallet:** PIN-protected hybrid vault wizard, create-only, full-screen secure steps ([f978528](https://github.com/hashpass-tech/hashpass.tech/commit/f9785283f0dbd1c411dba55f4ecd1b0466b9e9b6))
### Release Highlights
- formalize passive directory status; complete non-custodial wallet flow; PIN-protected hybrid vault wizard, create-only, full-screen secure steps; use valid wallet source link; register wallet migrations for core production; use shared passive status token; tighten balance test URL checks; address PR review findings on the gate, recovery and PIN change; use shared design tokens instead of literal radii and colors; explicit parameter types for the isolated changed-file typecheck

### Release scope
- Compared with: `v1.9.143` (the previous global release tag)

### Affected products & packages
- Documentation
- Release tooling

## [1.9.143](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.142...v1.9.143) (2026-10-25)


### Bug Fixes

* **wallet:** address PR review findings on the gate, recovery and PIN change ([98fb5c1](https://github.com/hashpass-tech/hashpass.tech/commit/98fb5c12d686bdd803fe3d7704554c11e733d09e))
* **wallet:** explicit parameter types for the isolated changed-file typecheck ([bb4d8dd](https://github.com/hashpass-tech/hashpass.tech/commit/bb4d8dd54e276692fe6c7c7bbc8691b6a60da1ec))
* **wallet:** use shared design tokens instead of literal radii and colors ([a9a27cb](https://github.com/hashpass-tech/hashpass.tech/commit/a9a27cb3a6a6c2ab9c3856af4dd19d07920dc082)), closes [#436](https://github.com/hashpass-tech/hashpass.tech/issues/436)


### Features

* **wallet:** PIN-protected hybrid vault wizard, create-only, full-screen secure steps ([f978528](https://github.com/hashpass-tech/hashpass.tech/commit/f9785283f0dbd1c411dba55f4ecd1b0466b9e9b6))
### Release Highlights
- formalize passive directory status; complete non-custodial wallet flow; PIN-protected hybrid vault wizard, create-only, full-screen secure steps; tighten balance test URL checks; address PR review findings on the gate, recovery and PIN change; use shared design tokens instead of literal radii and colors; explicit parameter types for the isolated changed-file typecheck

### Release scope
- Compared with: `v1.9.142` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Documentation
- Release tooling

## [1.9.142](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.141...v1.9.142) (2026-10-24)


### Bug Fixes

* **wallet:** explicit parameter types for the isolated changed-file typecheck ([bb4d8dd](https://github.com/hashpass-tech/hashpass.tech/commit/bb4d8dd54e276692fe6c7c7bbc8691b6a60da1ec))


### Features

* **wallet:** PIN-protected hybrid vault wizard, create-only, full-screen secure steps ([f978528](https://github.com/hashpass-tech/hashpass.tech/commit/f9785283f0dbd1c411dba55f4ecd1b0466b9e9b6))
### Release Highlights
- PIN-protected hybrid vault wizard, create-only, full-screen secure steps; explicit parameter types for the isolated changed-file typecheck

### Release scope
- Compared with: `v1.9.141` (the previous global release tag)

### Affected products & packages
- Mobile app
- SDK
- Auth
- Database migrations
- Documentation
- Release tooling

## [1.9.141](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.140...v1.9.141) (2026-10-23)


### Bug Fixes

* **auth:** deduplicate Better Auth OAuth identities ([3b0ed59](https://github.com/hashpass-tech/hashpass.tech/commit/3b0ed59b5cb7ddf42a9bb4512b8e48b0e5aea1c1))
### Release Highlights
- deduplicate Better Auth OAuth identities

### Release scope
- Compared with: `v1.9.140` (the previous global release tag)

### Affected products & packages
- Database migrations
- Documentation
- Release tooling

## [1.9.140](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.139...v1.9.140) (2026-10-23)


### Bug Fixes

* **auth:** bound Better Auth session requests ([26136b4](https://github.com/hashpass-tech/hashpass.tech/commit/26136b4807bcbcb7ad39de82b4ae6badf9c50862))
### Release Highlights
- bound Better Auth session requests

### Release scope
- Compared with: `v1.9.139` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth

## [1.9.139](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.137...v1.9.139) (2026-10-22)
### Released
- Version 1.9.139 release

### Release scope
- Compared with: `v1.9.137` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.138](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.137...v1.9.138) (2026-10-22)
### Released
- Version 1.9.138 release

### Release scope
- Compared with: `v1.9.137` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.137](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.135...v1.9.137) (2026-10-22)


### Features

* **marketing:** prepare BSL 2026 campaign and reusable admin operations ([12eab30](https://github.com/hashpass-tech/hashpass.tech/commit/12eab30c65d78ff890302ce5630bda2913d11cc4))
* **speakers:** guided profile claim with email verification and admin alerts ([d1f6e64](https://github.com/hashpass-tech/hashpass.tech/commit/d1f6e6491dea65db7bdeb75dfa14d82277a31e4f))
### Release Highlights
- guided profile claim with email verification and admin alerts; prepare BSL 2026 campaign and reusable admin operations; select Node through .nvmrc in marketing storage workflow; preserve shared dev database pooler; resolve promotion PRs reliably

### Release scope
- Compared with: `v1.9.135` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Documentation
- Release tooling

## [1.9.136](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.135...v1.9.136) (2026-10-22)


### Features

* **marketing:** prepare BSL 2026 campaign and reusable admin operations ([12eab30](https://github.com/hashpass-tech/hashpass.tech/commit/12eab30c65d78ff890302ce5630bda2913d11cc4))
### Release Highlights
- prepare BSL 2026 campaign and reusable admin operations; preserve shared dev database pooler; resolve promotion PRs reliably

### Release scope
- Compared with: `v1.9.135` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Documentation
- Release tooling

## [1.9.135](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.134...v1.9.135) (2026-10-21)


### Features

* **contacts:** add interest-based networking and progression ([416f7f3](https://github.com/hashpass-tech/hashpass.tech/commit/416f7f3d66db82d3698270dc05472d30b6521ca5))
### Release Highlights
- add interest-based networking and progression; let the read-only backup role fetch pre-migration dumps

### Release scope
- Compared with: `v1.9.134` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Infrastructure
- Documentation
- Release tooling

## [1.9.134](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.133...v1.9.134) (2026-10-21)
### Released
- retention tiers, Object Lock, cross-region replica and pre-migration dump

### Release scope
- Compared with: `v1.9.133` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Documentation
- Release tooling

## [1.9.133](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.132...v1.9.133) (2026-10-21)
### Released
- Version 1.9.133 release

### Release scope
- Compared with: `v1.9.132` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Documentation
- Release tooling

## [1.9.132](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.131...v1.9.132) (2026-10-21)
### Released
- consolidate BSL production data into the core database; collapse speaker pass tiers into one expandable row and lift pending badge contrast; redirect hashpass.lat and www to hashpass.tech

### Release scope
- Compared with: `v1.9.131` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Infrastructure
- Documentation
- Release tooling

## [1.9.131](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.129...v1.9.131) (2026-10-20)
### Released
- type avatar upload error callback for isolated typecheck; striped capital-letter avatar fallback in sidebar and profile

### Release scope
- Compared with: `v1.9.129` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI

## [1.9.130](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.129...v1.9.130) (2026-10-20)
### Released
- type avatar upload error callback for isolated typecheck; striped capital-letter avatar fallback in sidebar and profile

### Release scope
- Compared with: `v1.9.129` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI

## [1.9.129](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.128...v1.9.129) (2026-10-20)
### Released
- single reload control, drop scroll-to-top

### Release scope
- Compared with: `v1.9.128` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation

## [1.9.128](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.127...v1.9.128) (2026-10-20)
### Released
- avoid typeof import cast that breaks isolated typecheck; drop effigy.im avatars that 500 on testimonials

### Release scope
- Compared with: `v1.9.127` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.127](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.126...v1.9.127) (2026-10-19)
### Released
- type block callbacks explicitly for isolated typecheck; make terms/privacy drawers read-only, shorten Storybook title; replace dead bsl2025.hashpass.tech links; back arrow falls back to home when opened directly

### Release scope
- Compared with: `v1.9.126` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.126](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.125...v1.9.126) (2026-10-19)


### Bug Fixes

* **platform:** improve support and static delivery ([2782a96](https://github.com/hashpass-tech/hashpass.tech/commit/2782a962760c652eb4b1f13339248d3096c0da22))
### Release Highlights
- improve support and static delivery

### Release scope
- Compared with: `v1.9.125` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Documentation
- Release tooling

## [1.9.125](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.124...v1.9.125) (2026-10-19)


### Bug Fixes

* **profile:** sync social avatars across drawer and uploads ([f52309b](https://github.com/hashpass-tech/hashpass.tech/commit/f52309b59febb886bc2e5fcd3f6f2e8c350a5695))
### Release Highlights
- sync social avatars across drawer and uploads

### Release scope
- Compared with: `v1.9.124` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.124](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.123...v1.9.124) (2026-10-19)


### Bug Fixes

* **auth:** route X OAuth callbacks through Better Auth ([4351abd](https://github.com/hashpass-tech/hashpass.tech/commit/4351abd2145ee38e9cdc3aa2f0dc93a090011dc4))
### Release Highlights
- route X OAuth callbacks through Better Auth

### Release scope
- Compared with: `v1.9.123` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation

## [1.9.123](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.122...v1.9.123) (2026-10-18)
### Released
- native X sign-in through the system auth session

### Release scope
- Compared with: `v1.9.122` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth

## [1.9.122](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.121...v1.9.122) (2026-10-18)
### Released
- Version 1.9.122 release

### Release scope
- Compared with: `v1.9.121` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.121](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.120...v1.9.121) (2026-10-18)
### Released
- route BSL speakers to the correct tenant

### Release scope
- Compared with: `v1.9.120` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.120](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.119...v1.9.120) (2026-10-17)


### Features

* **mobile:** compact dashboard sidebar ([07d6bd7](https://github.com/hashpass-tech/hashpass.tech/commit/07d6bd7666d33555b2cd81225273333964e3d28f))
### Release Highlights
- compact dashboard sidebar

### Release scope
- Compared with: `v1.9.119` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation

## [1.9.119](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.118...v1.9.119) (2026-10-17)


### Bug Fixes

* **auth:** preserve Apple form-post callback ([5321f76](https://github.com/hashpass-tech/hashpass.tech/commit/5321f76d209f77dfb01349ffa5f5b25227914d1a))
### Release Highlights
- preserve Apple form-post callback

### Release scope
- Compared with: `v1.9.118` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure

## [1.9.118](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.117...v1.9.118) (2026-10-16)


### Bug Fixes

* **auth:** enable Apple form-post state cookies ([f984032](https://github.com/hashpass-tech/hashpass.tech/commit/f9840321114ff0ea2ffa0f43ff3922a455c6c3cf))
### Release Highlights
- enable Apple form-post state cookies

### Release scope
- Compared with: `v1.9.117` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.117](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.116...v1.9.117) (2026-10-16)


### Bug Fixes

* **auth:** preserve web OAuth callback parameters ([b418bb7](https://github.com/hashpass-tech/hashpass.tech/commit/b418bb7b337fdf52e55aea6e9b79b35fb26f94dd))
### Release Highlights
- preserve web OAuth callback parameters

### Release scope
- Compared with: `v1.9.116` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth

## [1.9.116](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.115...v1.9.116) (2026-10-15)
### Released
- complete native Apple sign-in

### Release scope
- Compared with: `v1.9.115` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth

## [1.9.115](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.114...v1.9.115) (2026-10-15)
### Released
- complete dashboard drawer translations

### Release scope
- Compared with: `v1.9.114` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.114](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.113...v1.9.114) (2026-10-15)
### Released
- refine responsive social sign-in

### Release scope
- Compared with: `v1.9.113` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.113](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.112...v1.9.113) (2026-10-15)
### Released
- Version 1.9.113 release

### Release scope
- Compared with: `v1.9.112` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.112](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.111...v1.9.112) (2026-10-15)


### Bug Fixes

* separate pending speaker profiles ([9d54a93](https://github.com/hashpass-tech/hashpass.tech/commit/9d54a932e7e78dc307d1e5da2840cb3a39e7bf15))
### Release Highlights
- separate pending speaker profiles

### Release scope
- Compared with: `v1.9.111` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Release tooling

## [1.9.111](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.110...v1.9.111) (2026-10-10)


### Bug Fixes

* **lukas:** drop unconfirmed TGE date, improve FAQ with real lukas.lat docs ([515435d](https://github.com/hashpass-tech/hashpass.tech/commit/515435d1963c71f9c760c6a7873bca1630732b53))
### Release Highlights
- drop unconfirmed TGE date, improve FAQ with real lukas.lat docs

### Release scope
- Compared with: `v1.9.110` (the previous global release tag)

### Affected products & packages
- Infrastructure

## [1.9.110](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.109...v1.9.110) (2026-10-10)


### Bug Fixes

* **lukas:** resolve omni-chain overlap/connector bugs, wire up i18n switcher ([bfd5570](https://github.com/hashpass-tech/hashpass.tech/commit/bfd55700a30c7cb9ba345b69cb8d22bca3fcf538))
### Release Highlights
- resolve omni-chain overlap/connector bugs, wire up i18n switcher

### Release scope
- Compared with: `v1.9.109` (the previous global release tag)

### Affected products & packages
- Infrastructure

## [1.9.109](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.108...v1.9.109) (2026-10-10)


### Bug Fixes

* **lukas:** rewrite landing copy, fix satellite overlap bug ([bdb8cc1](https://github.com/hashpass-tech/hashpass.tech/commit/bdb8cc122179a37412b175148181d7df54c5fbfe))
### Release Highlights
- rewrite landing copy, fix satellite overlap bug

### Release scope
- Compared with: `v1.9.108` (the previous global release tag)

### Affected products & packages
- Infrastructure

## [1.9.108](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.107...v1.9.108) (2026-10-10)
### Released
- Version 1.9.108 release

### Release scope
- Compared with: `v1.9.107` (the previous global release tag)

### Affected products & packages
- Shared repository changes only

## [1.9.107](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.104...v1.9.107) (2026-10-10)


### Bug Fixes

* **ci:** address Lukas deployment review ([1706061](https://github.com/hashpass-tech/hashpass.tech/commit/170606115a8ae63c98476b4b4f3f2a63e9ea327c))
* **ci:** preserve every queued Lukas publication ([1ca324b](https://github.com/hashpass-tech/hashpass.tech/commit/1ca324b3bca3dabba8fa9c4ed849ff1257c85722))
* **ci:** queue Lukas publish job safely ([635fd28](https://github.com/hashpass-tech/hashpass.tech/commit/635fd283f1e3c20fd4d76ea63f899194715f3f48))
* **ci:** redact AWS account mismatch details ([7596a33](https://github.com/hashpass-tech/hashpass.tech/commit/7596a337798ab93a1a553915dd68c40db1c06773))
* **ci:** release from post-merge main push ([977bd48](https://github.com/hashpass-tech/hashpass.tech/commit/977bd48f5a2c6e27326e5a855b5c51f56918ed5d))
* **ci:** repair Lukas reusable workflow validation ([28f77f6](https://github.com/hashpass-tech/hashpass.tech/commit/28f77f61f77730f1a439f0407522a10729d9fb0f))
* **ci:** report promotion resolution failures ([a263a9e](https://github.com/hashpass-tech/hashpass.tech/commit/a263a9e690089b0901c185f3e2a234152145ec75))
* **ci:** require release refs for Lukas pushes ([c0beb1a](https://github.com/hashpass-tech/hashpass.tech/commit/c0beb1ae34f76b13ce216996ceac89d2d6489d1f))
* **ci:** restrict manual Lukas deploys to released refs ([39ec912](https://github.com/hashpass-tech/hashpass.tech/commit/39ec912866f09cdf8e5e4d59c2845728ad4cffa9))
* **ci:** use production Lukas deploy role ([4d31ea7](https://github.com/hashpass-tech/hashpass.tech/commit/4d31ea7bdd8ec365b37c704d1fe285290393dc7c))
* **ci:** use supported Lukas concurrency syntax ([f75a193](https://github.com/hashpass-tech/hashpass.tech/commit/f75a193704dd7a28ce8d189ed12b009cb16ff6c9))
* **lukas:** add SEO metadata and social assets ([424c867](https://github.com/hashpass-tech/hashpass.tech/commit/424c86734be5a1a67173bb099e63f5587a2c70d0))
### Release Highlights
- use production Lukas deploy role; report promotion resolution failures; release from post-merge main push; redact AWS account mismatch details; repair Lukas reusable workflow validation; add SEO metadata and social assets; preserve every queued Lukas publication; use supported Lukas concurrency syntax; queue Lukas publish job safely; address Lukas deployment review; require release refs for Lukas pushes; restrict manual Lukas deploys to released refs

### Release scope
- Compared with: `v1.9.104` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Documentation
- Release tooling

## [1.9.106](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.104...v1.9.106) (2026-10-09)


### Bug Fixes

* **ci:** address Lukas deployment review ([1706061](https://github.com/hashpass-tech/hashpass.tech/commit/170606115a8ae63c98476b4b4f3f2a63e9ea327c))
* **ci:** preserve every queued Lukas publication ([1ca324b](https://github.com/hashpass-tech/hashpass.tech/commit/1ca324b3bca3dabba8fa9c4ed849ff1257c85722))
* **ci:** queue Lukas publish job safely ([635fd28](https://github.com/hashpass-tech/hashpass.tech/commit/635fd283f1e3c20fd4d76ea63f899194715f3f48))
* **ci:** require release refs for Lukas pushes ([c0beb1a](https://github.com/hashpass-tech/hashpass.tech/commit/c0beb1ae34f76b13ce216996ceac89d2d6489d1f))
* **ci:** restrict manual Lukas deploys to released refs ([39ec912](https://github.com/hashpass-tech/hashpass.tech/commit/39ec912866f09cdf8e5e4d59c2845728ad4cffa9))
* **ci:** use supported Lukas concurrency syntax ([f75a193](https://github.com/hashpass-tech/hashpass.tech/commit/f75a193704dd7a28ce8d189ed12b009cb16ff6c9))
* **lukas:** add SEO metadata and social assets ([424c867](https://github.com/hashpass-tech/hashpass.tech/commit/424c86734be5a1a67173bb099e63f5587a2c70d0))
### Release Highlights
- add SEO metadata and social assets; preserve every queued Lukas publication; use supported Lukas concurrency syntax; queue Lukas publish job safely; address Lukas deployment review; require release refs for Lukas pushes; restrict manual Lukas deploys to released refs

### Release scope
- Compared with: `v1.9.104` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Documentation
- Release tooling

## [1.9.105](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.104...v1.9.105) (2026-10-08)


### Bug Fixes

* **ci:** require release refs for Lukas pushes ([c0beb1a](https://github.com/hashpass-tech/hashpass.tech/commit/c0beb1ae34f76b13ce216996ceac89d2d6489d1f))
* **ci:** restrict manual Lukas deploys to released refs ([39ec912](https://github.com/hashpass-tech/hashpass.tech/commit/39ec912866f09cdf8e5e4d59c2845728ad4cffa9))
### Release Highlights
- require release refs for Lukas pushes; restrict manual Lukas deploys to released refs

### Release scope
- Compared with: `v1.9.104` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Documentation
- Release tooling

## [1.9.104](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.103...v1.9.104) (2026-10-07)


### Features

* **speakers:** publish profiles and queue meeting requests ([8abfb0a](https://github.com/hashpass-tech/hashpass.tech/commit/8abfb0a1a3d5805b574347abcdd9ae260f1cbbec))
### Release Highlights
- publish profiles and queue meeting requests

### Release scope
- Compared with: `v1.9.103` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Release tooling

## [1.9.103](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.102...v1.9.103) (2026-10-07)


### Bug Fixes

* **ci:** configure BSL Colombia sync credentials and remove retired events domain ([69a528e](https://github.com/hashpass-tech/hashpass.tech/commit/69a528eb07272d306c14c9a6ae5a137431f6ef1a))
### Release Highlights
- configure BSL Colombia sync credentials and remove retired events domain

### Release scope
- Compared with: `v1.9.102` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- Infrastructure
- Release tooling

## [1.9.102](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.101...v1.9.102) (2026-10-06)


### Features

* **auth:** add Sign in with X (Twitter) via Better Auth (web only) ([a803980](https://github.com/hashpass-tech/hashpass.tech/commit/a8039801aa7835d6fd7cc0f7decead4425b2e045))
### Release Highlights
- add Sign in with X (Twitter) via Better Auth (web only)

### Release scope
- Compared with: `v1.9.101` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth
- Documentation

## [1.9.101](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.100...v1.9.101) (2026-10-06)


### Features

* **lukas:** add branded favicon and legal footer ([da9ebf7](https://github.com/hashpass-tech/hashpass.tech/commit/da9ebf700c6609535030c653b761591c0ec2ac94))
### Release Highlights
- add branded favicon and legal footer

### Release scope
- Compared with: `v1.9.100` (the previous global release tag)

### Affected products & packages
- Infrastructure

## [1.9.100](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.99...v1.9.100) (2026-10-06)


### Bug Fixes

* **dev-tools:** create Lukas build output path correctly ([63028f6](https://github.com/hashpass-tech/hashpass.tech/commit/63028f670de2289fd6501f381508c9647a0c163f))
* **lukas:** serve landing from lks route ([fc73605](https://github.com/hashpass-tech/hashpass.tech/commit/fc7360534ce36a968e41cecd32fdcb1f9b9d242b))


### Features

* **lukas:** align landing with LatAm index ([295cc7d](https://github.com/hashpass-tech/hashpass.tech/commit/295cc7ded43da8137ed9afbd75c4d6517c1882f3))
### Release Highlights
- align landing with LatAm index; serve landing from lks route; create Lukas build output path correctly

### Release scope
- Compared with: `v1.9.99` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Release tooling

## [1.9.99](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.98...v1.9.99) (2026-10-05)


### Features

* **mobile:** gate guest-mode agenda/speakers on per-event public flags ([5a4b476](https://github.com/hashpass-tech/hashpass.tech/commit/5a4b47666a416bab86e2201c62abfab7ccdbc4aa))
### Release Highlights
- gate guest-mode agenda/speakers on per-event public flags

### Release scope
- Compared with: `v1.9.98` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations

## [1.9.98](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.97...v1.9.98) (2026-10-05)


### Bug Fixes

* **auth:** preserve local Better Auth OAuth sessions ([fdcc921](https://github.com/hashpass-tech/hashpass.tech/commit/fdcc9211d0276397de719dc2d048cd0e82d25ac4))
### Release Highlights
- preserve local Better Auth OAuth sessions

### Release scope
- Compared with: `v1.9.97` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth

## [1.9.97](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.95...v1.9.97) (2026-10-04)


### Bug Fixes

* **calendar:** publish complete agenda subscriptions ([2220ae0](https://github.com/hashpass-tech/hashpass.tech/commit/2220ae08e9ed451ba911bb152ff23f805e27a61b))
* **mobile:** create logos/bsl directory to stop Metro ENOENT error loop ([0fcd207](https://github.com/hashpass-tech/hashpass.tech/commit/0fcd207534e689dfb0e43925e49e0239f581df9b))
* **mobile:** resolve local BSL assets and OAuth errors ([30521bb](https://github.com/hashpass-tech/hashpass.tech/commit/30521bb14cb5397b84a36ef5e3afdebd71957a77))


### Features

* add calendar subscriptions in settings ([48ae613](https://github.com/hashpass-tech/hashpass.tech/commit/48ae61320f5ba95883c1621e847790bced84a0e7))
### Release Highlights
- add calendar subscriptions in settings; publish complete agenda subscriptions; resolve local BSL assets and OAuth errors; create logos/bsl directory to stop Metro ENOENT error loop

### Release scope
- Compared with: `v1.9.95` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth
- Documentation

## [1.9.96](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.95...v1.9.96) (2026-10-04)


### Bug Fixes

* **mobile:** create logos/bsl directory to stop Metro ENOENT error loop ([0fcd207](https://github.com/hashpass-tech/hashpass.tech/commit/0fcd207534e689dfb0e43925e49e0239f581df9b))
* **mobile:** resolve local BSL assets and OAuth errors ([30521bb](https://github.com/hashpass-tech/hashpass.tech/commit/30521bb14cb5397b84a36ef5e3afdebd71957a77))
### Release Highlights
- resolve local BSL assets and OAuth errors; create logos/bsl directory to stop Metro ENOENT error loop

### Release scope
- Compared with: `v1.9.95` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth
- Documentation

## [1.9.95](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.94...v1.9.95) (2026-10-04)


### Bug Fixes

* **dev-tools:** resolve claim_port subshell bug that broke duplicate-port detection ([397aaf4](https://github.com/hashpass-tech/hashpass.tech/commit/397aaf4c58cb52789a59770a5c5cf151ffa36614))
* **localpass:** regenerate lockfile, adopt shared UI, add real coverage ([2860b2b](https://github.com/hashpass-tech/hashpass.tech/commit/2860b2b32c6554850dfe70dcb3b50810576566ed))
* **localproof:** address PR review findings (subtree history, release push/guard) ([c8212b9](https://github.com/hashpass-tech/hashpass.tech/commit/c8212b9b6fa7ea626d79e92a0ab3cae37dff725e)), closes [#324](https://github.com/hashpass-tech/hashpass.tech/issues/324)
* **localproof:** give the labeled illustration and trust-strip a nameable role ([b2310f2](https://github.com/hashpass-tech/hashpass.tech/commit/b2310f20e410315f7574b17f82fb012e2cc358e4))
* **localproof:** honor reduced motion and contrast ([f5a3f30](https://github.com/hashpass-tech/hashpass.tech/commit/f5a3f300663e6b938ccececfef367b65c50c340f))
* **tools:** exclude apps/localpass from typecheck-changed's mobile sandbox ([ae0fc9d](https://github.com/hashpass-tech/hashpass.tech/commit/ae0fc9dfb8eab749ae6e1825bbe938483c9da48d))


### Features

* add LocalPass offline tourism MVP ([8f3c632](https://github.com/hashpass-tech/hashpass.tech/commit/8f3c63294ab8a2b59873fc5a575748e14271cca7))
* **dev-tools:** add --local-proof flag to dev:all for the LocalProof site ([1818ed6](https://github.com/hashpass-tech/hashpass.tech/commit/1818ed6359dd01011943f393e072f92030c1c3ee))
* **localpass-node:** add captive portal firmware ([9020d77](https://github.com/hashpass-tech/hashpass.tech/commit/9020d77c88685a51c62132c5f261c420ffc56564))
* **localpass-node:** add ESP8266 PlatformIO config ([05f171c](https://github.com/hashpass-tech/hashpass.tech/commit/05f171ca35c0c4a34d8907432021567cdcd9e253))
* **localpass-node:** add lightweight offline portal ([799b0bb](https://github.com/hashpass-tech/hashpass.tech/commit/799b0bbe72eac43cad6ad37337695eae674c1a8c))
* **localpass:** add demo/tech videos, demo page, one-page PDF report, and source zip ([514a507](https://github.com/hashpass-tech/hashpass.tech/commit/514a507d94680fbdb72a71000bf50969bc41f635))
* **localpass:** add version tracker, release script, and footer display ([f04e83d](https://github.com/hashpass-tech/hashpass.tech/commit/f04e83d8ca9469b4fbae89553740b05092367a82))
* **localproof:** add apex_target toggle for GitHub Pages cutover ([863d532](https://github.com/hashpass-tech/hashpass.tech/commit/863d532da04f699fed73c498b84cd44f04c4a805))
* redesign LocalProof public website ([b70cd09](https://github.com/hashpass-tech/hashpass.tech/commit/b70cd093b83fbb5844039bd0f2caa0abfa0bde87))
### Release Highlights
- add demo/tech videos, demo page, one-page PDF report, and source zip; add --local-proof flag to dev:all for the LocalProof site; add version tracker, release script, and footer display; add apex_target toggle for GitHub Pages cutover; redesign LocalProof public website; add lightweight offline portal; add captive portal firmware; add ESP8266 PlatformIO config; add LocalPass offline tourism MVP; resolve claim_port subshell bug that broke duplicate-port detection; give the labeled illustration and trust-strip a nameable role; honor reduced motion and contrast; address PR review findings (subtree history, release push/guard); exclude apps/localpass from typecheck-changed's mobile sandbox; regenerate lockfile, adopt shared UI, add real coverage

### Release scope
- Compared with: `v1.9.94` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Documentation
- Release tooling

## [1.9.94](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.93...v1.9.94) (2026-10-03)


### Features

* E2E chat encryption key backup and restore ([3373dbc](https://github.com/hashpass-tech/hashpass.tech/commit/3373dbc4d0775def938a632868cf7b999fd65850))
### Release Highlights
- E2E chat encryption key backup and restore

### Release scope
- Compared with: `v1.9.93` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations

## [1.9.93](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.92...v1.9.93) (2026-10-03)
### Released
- Version 1.9.93 release

### Release scope
- Compared with: `v1.9.92` (the previous global release tag)

### Affected products & packages
- Shared repository changes only

## [1.9.92](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.91...v1.9.92) (2026-10-03)


### Bug Fixes

* harden landing motion and carousel behavior ([bb1959c](https://github.com/hashpass-tech/hashpass.tech/commit/bb1959cc629ba62911c781de74b581320ed255ed))
### Release Highlights
- harden landing motion and carousel behavior

### Release scope
- Compared with: `v1.9.91` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth
- Infrastructure

## [1.9.91](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.90...v1.9.91) (2026-10-02)


### Bug Fixes

* **events:** load Hash Poker tickets from PKRR ([8f6c0ae](https://github.com/hashpass-tech/hashpass.tech/commit/8f6c0ae9ac22d50b96d5c15db2f019ac4068f6b7))
### Release Highlights
- load Hash Poker tickets from PKRR

### Release scope
- Compared with: `v1.9.90` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.90](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.89...v1.9.90) (2026-10-02)


### Features

* **events:** add organizer and discovery experience ([2691f8b](https://github.com/hashpass-tech/hashpass.tech/commit/2691f8b9021d694d191b6cafa746e72f4e06170d))
### Release Highlights
- add Colombia Blockchain Week speaker banner (web); add Colombia Blockchain Week speaker-application CTA (mobile); add organizer and discovery experience

### Release scope
- Compared with: `v1.9.89` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app

## [1.9.89](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.88...v1.9.89) (2026-10-02)
### Released
- replace embedded ticket checkout with an explicit organizer handoff; pin BSL Colombia sync uploads to the speaker assets bucket region; keep Apple sign-in state cookie alive across its form_post callback

### Release scope
- Compared with: `v1.9.88` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.88](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.87...v1.9.88) (2026-10-01)
### Released
- Version 1.9.88 release

### Release scope
- Compared with: `v1.9.87` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation

## [1.9.87](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.85...v1.9.87) (2026-10-01)


### Bug Fixes

* **ios:** initialize pnpm before caching ([e2db54d](https://github.com/hashpass-tech/hashpass.tech/commit/e2db54dfc56be1de18eb7674fe788f90dc8e4660))


### Features

* **ios:** retain signed build artifact ([ea97e74](https://github.com/hashpass-tech/hashpass.tech/commit/ea97e74802237bbee777f76482be02b237db583c))
### Release Highlights
- add Sign in with Apple; retain signed build artifact; initialize pnpm before caching

### Release scope
- Compared with: `v1.9.85` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth
- Documentation
- Release tooling

## [1.9.86](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.84...v1.9.86) (2026-09-30)


### Bug Fixes

* **ios:** initialize pnpm before caching ([e2db54d](https://github.com/hashpass-tech/hashpass.tech/commit/e2db54dfc56be1de18eb7674fe788f90dc8e4660))
* **ios:** use registered App Store bundle identifier ([56c22f0](https://github.com/hashpass-tech/hashpass.tech/commit/56c22f07047d65b42d5776750159fc2acdc0f9b8))
* **mobile:** preserve Android Fastlane package ID ([ebc0b2d](https://github.com/hashpass-tech/hashpass.tech/commit/ebc0b2d4fc50e6f5401393410e195e6a4b2aa486))
* **mobile:** type the CaptchaWidget test mock to accept its props arg ([858cf20](https://github.com/hashpass-tech/hashpass.tech/commit/858cf205dd966ea96cfaf25c0d88ca13a78ddbce))
### Release Highlights
- initialize pnpm before caching; type the CaptchaWidget test mock to accept its props arg; preserve Android Fastlane package ID; use registered App Store bundle identifier

### Release scope
- Compared with: `v1.9.84` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.85](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.84...v1.9.85) (2026-09-30)


### Bug Fixes

* **ios:** use registered App Store bundle identifier ([56c22f0](https://github.com/hashpass-tech/hashpass.tech/commit/56c22f07047d65b42d5776750159fc2acdc0f9b8))
### Release Highlights
- use registered App Store bundle identifier

### Release scope
- Compared with: `v1.9.84` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.84](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.83...v1.9.84) (2026-09-30)


### Bug Fixes

* **dev:** make local Frappe Helpdesk startup in dev:all non-fatal and idempotent ([e87f77f](https://github.com/hashpass-tech/hashpass.tech/commit/e87f77fa7671f1ee39064f8cefb6f11e1c9a6d1c))
* **mobile:** use distinct icons for venue and city/country rows ([40b0eb0](https://github.com/hashpass-tech/hashpass.tech/commit/40b0eb0a982c401b86c36e746eff433ac57070a6))


### Features

* **dev:** wire local Frappe Helpdesk into dev:all for Contact Support simulation ([2510216](https://github.com/hashpass-tech/hashpass.tech/commit/2510216c193ef475c616b69f009bd42a1cb13c90)), closes [#3800](https://github.com/hashpass-tech/hashpass.tech/issues/3800)
* **mobile:** add iOS Fastlane/TestFlight release pipeline ([a3aaf82](https://github.com/hashpass-tech/hashpass.tech/commit/a3aaf8203523b73c53b509a7533d47c179471b2c))
* **support:** public anonymous ticket submission gated by web CAPTCHA ([cab6b1e](https://github.com/hashpass-tech/hashpass.tech/commit/cab6b1efbab69ffd00ca2537a18218619a2ca703))
### Release Highlights
- add iOS Fastlane/TestFlight release pipeline; public anonymous ticket submission gated by web CAPTCHA; wire local Frappe Helpdesk into dev:all for Contact Support simulation; make local Frappe Helpdesk startup in dev:all non-fatal and idempotent; use distinct icons for venue and city/country rows

### Release scope
- Compared with: `v1.9.83` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.83](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.81...v1.9.83) (2026-09-30)


### Features

* **support:** Frappe Helpdesk integration + design-system drift fixes ([68e18a5](https://github.com/hashpass-tech/hashpass.tech/commit/68e18a5081a8cbce757b1a672563580e4d125ffb))
* **ui:** vertical action buttons, super-index type filter, HoverText, full venue location ([18a400f](https://github.com/hashpass-tech/hashpass.tech/commit/18a400f599ec0f53060b1d8092024a6b77a78179))
### Release Highlights
- Frappe Helpdesk integration + design-system drift fixes; vertical action buttons, super-index type filter, HoverText, full venue location

### Release scope
- Compared with: `v1.9.81` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI

## [1.9.82](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.81...v1.9.82) (2026-09-29)


### Features

* **ui:** vertical action buttons, super-index type filter, HoverText, full venue location ([18a400f](https://github.com/hashpass-tech/hashpass.tech/commit/18a400f599ec0f53060b1d8092024a6b77a78179))
### Release Highlights
- vertical action buttons, super-index type filter, HoverText, full venue location

### Release scope
- Compared with: `v1.9.81` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI

## [1.9.81](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.80...v1.9.81) (2026-09-29)


### Features

* **agenda:** skeleton-based reload instead of full splash, consolidate icon reveal buttons ([b3b103b](https://github.com/hashpass-tech/hashpass.tech/commit/b3b103bf8032d57b3bae0db27eda55a838c21941))
* **release:** auto-chain production after beta on native mobile release ([ae96637](https://github.com/hashpass-tech/hashpass.tech/commit/ae96637a39c11a97062ab2565f919e4479ba2cd5))
* **web-app:** add CIG analytics tracker script to hashpass.club ([a66d66c](https://github.com/hashpass-tech/hashpass.tech/commit/a66d66ca6713e7c99cc5985deb4657f8f0b6960f))
### Release Highlights
- skeleton-based reload instead of full splash, consolidate icon reveal buttons; add CIG analytics tracker script to hashpass.club; auto-chain production after beta on native mobile release

### Release scope
- Compared with: `v1.9.80` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- Shared UI
- Documentation
- Release tooling

## [1.9.80](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.79...v1.9.80) (2026-09-29)


### Bug Fixes

* improve mobile dashboard and agenda controls ([d87e0de](https://github.com/hashpass-tech/hashpass.tech/commit/d87e0de28b661ec6322b529a82bbefbaede85525))
### Release Highlights
- improve mobile dashboard and agenda controls

### Release scope
- Compared with: `v1.9.79` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.79](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.78...v1.9.79) (2026-09-29)


### Bug Fixes

* **mobile:** export testID helpers used by PR [#291](https://github.com/hashpass-tech/hashpass.tech/issues/291) coverage tests ([0856b45](https://github.com/hashpass-tech/hashpass.tech/commit/0856b456e40656e6fe2ac6022f46c25381be9383))
* stabilize agenda controls and auth bridge ([65d99f6](https://github.com/hashpass-tech/hashpass.tech/commit/65d99f6123dfec973eb4e00820aede35e7f64a6f))
### Release Highlights
- stabilize agenda controls and auth bridge; export testID helpers used by PR #291 coverage tests

### Release scope
- Compared with: `v1.9.78` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.78](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.77...v1.9.78) (2026-09-29)


### Bug Fixes

* **mobile:** polish agenda and PWA interactions ([b2c44c3](https://github.com/hashpass-tech/hashpass.tech/commit/b2c44c34d721e5e561aba04d777e1ae229d288d9))
### Release Highlights
- polish agenda and PWA interactions

### Release scope
- Compared with: `v1.9.77` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.77](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.76...v1.9.77) (2026-09-29)


### Bug Fixes

* complete consolidated release safeguards ([4fa7616](https://github.com/hashpass-tech/hashpass.tech/commit/4fa761618b1078bfd0b84909e57aec3a7aaa6a1a))
* **events:** harden Colombia programme sync ([1b301ad](https://github.com/hashpass-tech/hashpass.tech/commit/1b301ad2c6d962957631e685b1a1d7b8b31c248e))


### Features

* **events:** sync BSL Colombia programme ([37140a9](https://github.com/hashpass-tech/hashpass.tech/commit/37140a93739416018a36f8d209b2be3c8adb3263))
### Release Highlights
- add event hero video fallbacks; sync BSL Colombia programme; complete consolidated release safeguards; preserve signed MCP consent query; harden Colombia programme sync

### Release scope
- Compared with: `v1.9.76` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Documentation
- Release tooling

## [1.9.76](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.75...v1.9.76) (2026-09-29)
### Released
- refresh Helpdesk proxy after deploy; use external Plane object storage; restore self-hosted deployment path

### Release scope
- Compared with: `v1.9.75` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Self-hosted operations
- Release tooling

## [1.9.75](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.74...v1.9.75) (2026-09-28)
### Released
- Version 1.9.75 release

### Release scope
- Compared with: `v1.9.74` (the previous global release tag)

### Affected products & packages
- Mobile app
- Self-hosted operations
- Release tooling

## [1.9.74](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.73...v1.9.74) (2026-09-28)
### Released
- add OAuth-protected Plane gateway

### Release scope
- Compared with: `v1.9.73` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth
- Database migrations
- Self-hosted operations

## [1.9.73](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.71...v1.9.73) (2026-09-28)


### Bug Fixes

* **ops:** harden storage upgrade path ([2dd45f5](https://github.com/hashpass-tech/hashpass.tech/commit/2dd45f5826b83bf4179334a21d317e669ce9ccff))
### Release Highlights
- harden storage upgrade path

### Release scope
- Compared with: `v1.9.71` (the previous global release tag)

### Affected products & packages
- Club web
- Self-hosted operations
- Release tooling

## [1.9.72](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.71...v1.9.72) (2026-09-27)
### Released
- Version 1.9.72 release

### Release scope
- Compared with: `v1.9.71` (the previous global release tag)

### Affected products & packages
- Club web

## [1.9.71](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.70...v1.9.71) (2026-09-26)


### Features

* improve public event and install experiences ([6020c7c](https://github.com/hashpass-tech/hashpass.tech/commit/6020c7c7cbf2ddfcaeb5ad1a8440611ed961d240))
### Release Highlights
- improve public event and install experiences

### Release scope
- Compared with: `v1.9.70` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- Shared UI
- Documentation
- Release tooling

## [1.9.70](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.69...v1.9.70) (2026-09-26)


### Bug Fixes

* use DOM morph renderer on web ([8713aec](https://github.com/hashpass-tech/hashpass.tech/commit/8713aec67ad18610bccbf7d36f509fda8157a082))
### Release Highlights
- use DOM morph renderer on web

### Release scope
- Compared with: `v1.9.69` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.69](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.68...v1.9.69) (2026-09-26)
### Released
- morph info icon on hover; simplify executive signature

### Release scope
- Compared with: `v1.9.68` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.68](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.67...v1.9.68) (2026-09-26)
### Released
- normalize escaped lines in privacy scan; sync drawers from canonical docs

### Release scope
- Compared with: `v1.9.67` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- Documentation
- Release tooling

## [1.9.67](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.66...v1.9.67) (2026-09-25)
### Released
- add developer SDK documentation hub

### Release scope
- Compared with: `v1.9.66` (the previous global release tag)

### Affected products & packages
- Documentation

## [1.9.66](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.65...v1.9.66) (2026-09-25)
### Released
- protect carousel artwork from text overlays; serve legacy email signature assets

### Release scope
- Compared with: `v1.9.65` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.65](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.64...v1.9.65) (2026-09-25)


### Bug Fixes

* **invites:** repair pending Business access requests ([25fcf75](https://github.com/hashpass-tech/hashpass.tech/commit/25fcf75f04c5bb00a5869c73b449d3e30e94a8ae))
### Release Highlights
- repair pending Business access requests

### Release scope
- Compared with: `v1.9.64` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Documentation
- Release tooling

## [1.9.64](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.63...v1.9.64) (2026-09-25)
### Released
- add verified business invitation flow

### Release scope
- Compared with: `v1.9.63` (the previous global release tag)

### Affected products & packages
- Mobile app
- QR links API
- Database migrations
- Infrastructure
- Release tooling

## [1.9.63](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.62...v1.9.63) (2026-09-25)


### Features

* **video:** add branded event hero loops ([07476f2](https://github.com/hashpass-tech/hashpass.tech/commit/07476f28046a20367b41ff3a25d79690a53fea9b))
* **video:** add Claude event brief workflow ([5eaf762](https://github.com/hashpass-tech/hashpass.tech/commit/5eaf76289e470abd4d81c7f6021dc90a0a2cd2b2))
* **video:** add Diffusion Studio handoff ([f7b75e4](https://github.com/hashpass-tech/hashpass.tech/commit/f7b75e4b159fcd5abedd89fd8a466251c75f343a))
### Release Highlights
- add branded event hero loops; add Claude event brief workflow; add Diffusion Studio handoff

### Release scope
- Compared with: `v1.9.62` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.62](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.61...v1.9.62) (2026-09-25)


### Bug Fixes

* **support:** address PR security and integration review ([72dbd1b](https://github.com/hashpass-tech/hashpass.tech/commit/72dbd1b36b1ea67b10450b0b4a77e4618475f968))


### Features

* **operations:** add self-hosted Plane and Helpdesk stack ([1701b3b](https://github.com/hashpass-tech/hashpass.tech/commit/1701b3bb9bdbd4d3553e996237aff5ab3cab8c2c))
### Release Highlights
- add self-hosted Plane and Helpdesk stack; target the alias migration in ordering test; apply support schema in tenant migrations; address PR security and integration review

### Release scope
- Compared with: `v1.9.61` (the previous global release tag)

### Affected products & packages
- Mobile app
- SDK
- Database migrations
- Documentation
- Release tooling

## [1.9.61](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.60...v1.9.61) (2026-09-25)
### Released
- block untrusted SMS OTP sign-in

### Release scope
- Compared with: `v1.9.60` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.60](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.59...v1.9.60) (2026-09-24)
### Released
- organize mobile event discovery; add canonical event search aliases; align mobile explorer action

### Release scope
- Compared with: `v1.9.59` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Release tooling

## [1.9.59](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.58...v1.9.59) (2026-09-24)
### Released
- refine mobile event discovery

### Release scope
- Compared with: `v1.9.58` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.58](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.57...v1.9.58) (2026-09-24)
### Released
- restore mobile event discovery controls

### Release scope
- Compared with: `v1.9.57` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.57](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.56...v1.9.57) (2026-09-24)
### Released
- refine landing event discovery and PWA install

### Release scope
- Compared with: `v1.9.56` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI
- Infrastructure
- Documentation
- Release tooling

## [1.9.56](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.55...v1.9.56) (2026-09-24)
### Released
- add landing event discovery card

### Release scope
- Compared with: `v1.9.55` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.55](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.54...v1.9.55) (2026-09-24)
### Released
- correct landing and email asset paths

### Release scope
- Compared with: `v1.9.54` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.54](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.53...v1.9.54) (2026-09-23)


### Bug Fixes

* harden mobile landing safe areas ([18caef8](https://github.com/hashpass-tech/hashpass.tech/commit/18caef8ef5b445bc8365049c7d84ecd90b3317c3))
### Release Highlights
- harden mobile landing safe areas

### Release scope
- Compared with: `v1.9.53` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.53](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.52...v1.9.53) (2026-09-23)


### Bug Fixes

* prevent mobile carousel and PWA icon clipping ([cc45be3](https://github.com/hashpass-tech/hashpass.tech/commit/cc45be31fa1a7a2fc3da4cf2f9aaaafede7bf33e))
### Release Highlights
- prevent mobile carousel and PWA icon clipping

### Release scope
- Compared with: `v1.9.52` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.52](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.51...v1.9.52) (2026-09-23)


### Bug Fixes

* **ops:** install mail dependency in cost guard ([8baa05c](https://github.com/hashpass-tech/hashpass.tech/commit/8baa05c80fabb6e720ef1e238aee75d5745d3f7c))
* **ops:** provision pnpm for cost alerts ([6a2737c](https://github.com/hashpass-tech/hashpass.tech/commit/6a2737c6d7a3e81d95bb7b18bb96e97d422e713e))
* **ops:** send AWS cost alerts privately ([caab5cf](https://github.com/hashpass-tech/hashpass.tech/commit/caab5cfcc07af9b36537fdcd8c7cf6012bbdcf73))
### Release Highlights
- provision pnpm for cost alerts; install mail dependency in cost guard; send AWS cost alerts privately

### Release scope
- Compared with: `v1.9.51` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.51](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.50...v1.9.51) (2026-09-23)
### Released
- detect installed native updates

### Release scope
- Compared with: `v1.9.50` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.50](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.49...v1.9.50) (2026-09-23)
### Released
- fit landing carousel on phones

### Release scope
- Compared with: `v1.9.49` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.49](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.48...v1.9.49) (2026-09-22)


### Bug Fixes

* **mobile:** stop native startup crash from Features' raw fetch('/api/status') ([0bb39d0](https://github.com/hashpass-tech/hashpass.tech/commit/0bb39d0d46f9df44af24a3db25af8b5889f9d187))
* **mobile:** use branded HashpassLoader on remaining full-screen auth spinners ([264d9d5](https://github.com/hashpass-tech/hashpass.tech/commit/264d9d5b2a8e1551c5856c1ed2c67bc31ed739a0))
### Release Highlights
- use branded HashpassLoader on remaining full-screen auth spinners; stop native startup crash from Features' raw fetch('/api/status')

### Release scope
- Compared with: `v1.9.48` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.48](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.47...v1.9.48) (2026-09-21)
### Released
- Version 1.9.48 release

### Release scope
- Compared with: `v1.9.47` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Documentation

## [1.9.47](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.46...v1.9.47) (2026-09-21)
### Released
- Version 1.9.47 release

### Release scope
- Compared with: `v1.9.46` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Release tooling

## [1.9.46](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.45...v1.9.46) (2026-09-21)


### Bug Fixes

* **landing:** polish mobile carousel feedback ([e30495b](https://github.com/hashpass-tech/hashpass.tech/commit/e30495b8994ac8e778e11997bee046a686d0d53b))
### Release Highlights
- polish mobile carousel feedback

### Release scope
- Compared with: `v1.9.45` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.45](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.42...v1.9.45) (2026-09-20)


### Features

* **landing:** animate feature detail expansion ([42eba97](https://github.com/hashpass-tech/hashpass.tech/commit/42eba973727810fbffadab124f2fe6afd018fb32))
* **landing:** refine feature disclosures ([c64e462](https://github.com/hashpass-tech/hashpass.tech/commit/c64e462030e23b762a47ee9ab5f388c91989bf2e))
* **landing:** strengthen interactive feature sections ([7defdb3](https://github.com/hashpass-tech/hashpass.tech/commit/7defdb3a8535223801181d96865ad71e7cc5005d))
### Release Highlights
- strengthen interactive feature sections; animate feature detail expansion; refine feature disclosures

### Release scope
- Compared with: `v1.9.42` (the previous global release tag)

### Affected products & packages
- Mobile app
- Shared UI
- Release tooling

## [1.9.44](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.42...v1.9.44) (2026-09-20)


### Features

* **landing:** refine feature disclosures ([c64e462](https://github.com/hashpass-tech/hashpass.tech/commit/c64e462030e23b762a47ee9ab5f388c91989bf2e))
### Release Highlights
- refine feature disclosures

### Release scope
- Compared with: `v1.9.42` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.43](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.42...v1.9.43) (2026-09-20)


### Features

* **landing:** refine feature disclosures ([c64e462](https://github.com/hashpass-tech/hashpass.tech/commit/c64e462030e23b762a47ee9ab5f388c91989bf2e))
### Release Highlights
- refine feature disclosures

### Release scope
- Compared with: `v1.9.42` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.42](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.41...v1.9.42) (2026-09-20)


### Bug Fixes

* **android:** target API 36 for Google Play submissions ([48520da](https://github.com/hashpass-tech/hashpass.tech/commit/48520daefd336932545627a402ce72fafb75d60e))
### Release Highlights
- target API 36 for Google Play submissions

### Release scope
- Compared with: `v1.9.41` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation

## [1.9.41](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.40...v1.9.41) (2026-09-20)


### Features

* unify public explorer and wallet onboarding experience ([7706f55](https://github.com/hashpass-tech/hashpass.tech/commit/7706f550408e967affe422e293c0fade24bc3ab5))
### Release Highlights
- unify public explorer and wallet onboarding experience

### Release scope
- Compared with: `v1.9.40` (the previous global release tag)

### Affected products & packages
- Mobile app
- QR links API
- Shared UI
- Database migrations
- Infrastructure
- Documentation
- Release tooling

## [1.9.40](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.39...v1.9.40) (2026-09-20)


### Bug Fixes

* **auth:** animate only the {mode} word in the desktop hero, not the full line ([cf6ad59](https://github.com/hashpass-tech/hashpass.tech/commit/cf6ad59a7322918c4673eee90eaa5fc5b067633c))
### Release Highlights
- animate only the {mode} word in the desktop hero, not the full line

### Release scope
- Compared with: `v1.9.39` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation

## [1.9.39](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.38...v1.9.39) (2026-09-19)


### Features

* add partner media kit and public redirect ([2ab2bff](https://github.com/hashpass-tech/hashpass.tech/commit/2ab2bff922ecb6159c74306baf58c546bcb53388))
### Release Highlights
- add partner media kit and public redirect

### Release scope
- Compared with: `v1.9.38` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.38](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.37...v1.9.38) (2026-09-18)


### Bug Fixes

* **passes:** provision CBWeek access and verified event grants ([e4ce98c](https://github.com/hashpass-tech/hashpass.tech/commit/e4ce98c021386c493640918fddb73a7effb50977))
### Release Highlights
- provision CBWeek access and verified event grants

### Release scope
- Compared with: `v1.9.37` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Release tooling

## [1.9.37](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.36...v1.9.37) (2026-09-05)
### Released
- Version 1.9.37 release

### Release scope
- Compared with: `v1.9.36` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.36](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.35...v1.9.36) (2026-09-04)


### Bug Fixes

* **ci:** carry dist/server through the static-site artifact hand-off ([b01db84](https://github.com/hashpass-tech/hashpass.tech/commit/b01db844032b03506cce9493a5e43a1a7dadd833))
* **ci:** correct outage-monitor healthy-indicator check and shell injection risk ([e00be2b](https://github.com/hashpass-tech/hashpass.tech/commit/e00be2b378a6c04f3dc43b148f6c7ee887259169))


### Features

* **emails:** add Hashpass email signature, fix wordmark contrast ([96b2859](https://github.com/hashpass-tech/hashpass.tech/commit/96b28592b4d6dd4b859fc72cdf2a9faf609fc7e5))
### Release Highlights
- add Hashpass email signature, fix wordmark contrast; correct outage-monitor healthy-indicator check and shell injection risk; carry dist/server through the static-site artifact hand-off

### Release scope
- Compared with: `v1.9.35` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation
- Release tooling

## [1.9.35](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.34...v1.9.35) (2026-09-04)
### Released
- Version 1.9.35 release

### Release scope
- Compared with: `v1.9.34` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure
- Release tooling

## [1.9.34](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.33...v1.9.34) (2026-09-04)


### Bug Fixes

* **auth:** parse native-relayed magic-link fragment before classifying the callback ([8cfbc00](https://github.com/hashpass-tech/hashpass.tech/commit/8cfbc00de284303ffe46199f320a0c783a7dd97f))
* **mobile-app:** drive PWA update modal off controllerchange, not dead SW postMessage wires ([a302387](https://github.com/hashpass-tech/hashpass.tech/commit/a3023872dc0b3332fe528cefd32414ad03606acc))
### Release Highlights
- parse native-relayed magic-link fragment before classifying the callback; drive PWA update modal off controllerchange, not dead SW postMessage wires

### Release scope
- Compared with: `v1.9.33` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.33](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.32...v1.9.33) (2026-09-03)


### Bug Fixes

* **auth:** send magic-link token_hash in the hash fragment, not query string ([7ad24ad](https://github.com/hashpass-tech/hashpass.tech/commit/7ad24ad16779a21cac29f60590124393334f055d))
### Release Highlights
- send magic-link token_hash in the hash fragment, not query string

### Release scope
- Compared with: `v1.9.32` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.32](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.31...v1.9.32) (2026-09-03)


### Bug Fixes

* **auth:** stop emailing auto-consuming Supabase magic-link URLs ([fccf7a0](https://github.com/hashpass-tech/hashpass.tech/commit/fccf7a080a2ad13a2775531e1f97120edce231e8))
### Release Highlights
- stop emailing auto-consuming Supabase magic-link URLs

### Release scope
- Compared with: `v1.9.31` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.31](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.30...v1.9.31) (2026-09-03)
### Released
- Version 1.9.31 release

### Release scope
- Compared with: `v1.9.30` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Documentation
- Release tooling

## [1.9.30](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.29...v1.9.30) (2026-09-03)
### Released
- deliver magic links through backend

### Release scope
- Compared with: `v1.9.29` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.29](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.28...v1.9.29) (2026-09-03)
### Released
- route passwordless callbacks safely

### Release scope
- Compared with: `v1.9.28` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.28](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.27...v1.9.28) (2026-09-03)
### Released
- route magic links around Better Auth

### Release scope
- Compared with: `v1.9.27` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth

## [1.9.27](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.26...v1.9.27) (2026-09-03)


### Bug Fixes

* **auth:** guard Web Lock during server export ([bbaca2f](https://github.com/hashpass-tech/hashpass.tech/commit/bbaca2f1446226588f659184b6c4ce9c227ad755))
* **auth:** render event allies without repeats ([85a8a52](https://github.com/hashpass-tech/hashpass.tech/commit/85a8a5230c644c085a699aa3ed30efcde8690b77))
* **auth:** serialize Supabase session bootstrap ([7ea5843](https://github.com/hashpass-tech/hashpass.tech/commit/7ea584338a5ac0c03b094f91845ae49a010c6b97))
* **events:** guard banner text contrast ([6380f64](https://github.com/hashpass-tech/hashpass.tech/commit/6380f64085cf70d22d3d06f5f2b070a8329a3c99))
* **events:** rename CBWeek tenant and brand auth ([695739b](https://github.com/hashpass-tech/hashpass.tech/commit/695739bff2ff62905c78618541a0082c318d217a))
* **events:** scope Poker feed refresh to Poker ([2067a18](https://github.com/hashpass-tech/hashpass.tech/commit/2067a18fb093baa5c2f5eb1ebaf618b93920b24b))
* **events:** show countdown on hero films ([f1cf656](https://github.com/hashpass-tech/hashpass.tech/commit/f1cf656106ce9dbd2775b4d38d284e53f2a436ce))


### Features

* **cbweek:** add demo programme and speakers ([dd7688e](https://github.com/hashpass-tech/hashpass.tech/commit/dd7688e2e235a49f9140436751220a9848326852))
* **cbweek:** add past-edition speaker directory ([ee84b46](https://github.com/hashpass-tech/hashpass.tech/commit/ee84b464fd04e7e013a1c03f65de56ae2732c682))
* **demo:** grant courtesy passes on signup ([0cd1d06](https://github.com/hashpass-tech/hashpass.tech/commit/0cd1d06accc9ab1076a0203ee1b6170e41170f52))
* **events:** add CBWeek hero film ([6dd7b16](https://github.com/hashpass-tech/hashpass.tech/commit/6dd7b162d4a1593866d0866aedf908642d0d12e7))
* **events:** provision Colombia Blockchain Week 2026 tenant ([a0ee54f](https://github.com/hashpass-tech/hashpass.tech/commit/a0ee54ff9ee76a191bc2e0b7c563e55eaf49ade6))
### Release Highlights
- add past-edition speaker directory; add demo programme and speakers; grant courtesy passes on signup; add CBWeek hero film; provision Colombia Blockchain Week 2026 tenant; show countdown on hero films; guard banner text contrast; guard Web Lock during server export; scope Poker feed refresh to Poker; render event allies without repeats; serialize Supabase session bootstrap; rename CBWeek tenant and brand auth

### Release scope
- Compared with: `v1.9.26` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Infrastructure
- Release tooling

## [1.9.26](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.25...v1.9.26) (2026-08-25)


### Bug Fixes

* **auth:** route core through better auth ([4bc2d9c](https://github.com/hashpass-tech/hashpass.tech/commit/4bc2d9c4f16f45f2b8205796cfe7e63ed9abe5c8))
### Release Highlights
- route core through better auth

### Release scope
- Compared with: `v1.9.25` (the previous global release tag)

### Affected products & packages
- Mobile app
- Documentation

## [1.9.25](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.24...v1.9.25) (2026-08-25)


### Bug Fixes

* **auth:** repair magic links and simplify calendar actions ([da21979](https://github.com/hashpass-tech/hashpass.tech/commit/da21979f57c473003d1abf14a2f764c62455a250))
### Release Highlights
- repair magic links and simplify calendar actions

### Release scope
- Compared with: `v1.9.24` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.24](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.23...v1.9.24) (2026-08-25)


### Features

* **agenda:** add calendar links for sessions ([1e5bfec](https://github.com/hashpass-tech/hashpass.tech/commit/1e5bfec79ef8000713a3e66d677ffbda6383e38d))
* **email:** refresh Hashpass welcome experience ([1fce82a](https://github.com/hashpass-tech/hashpass.tech/commit/1fce82a954639e1ba9986cb082c9852823fbc96c))
### Release Highlights
- refresh Hashpass welcome experience; add calendar links for sessions

### Release scope
- Compared with: `v1.9.23` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.23](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.22...v1.9.23) (2026-08-25)


### Bug Fixes

* **auth:** repair legacy email identities ([e930e35](https://github.com/hashpass-tech/hashpass.tech/commit/e930e35cb6eb45e05ae505f8760b78d47bbbb131))
* **club-web:** improve hero contrast and title response ([a798722](https://github.com/hashpass-tech/hashpass.tech/commit/a7987229dba91187d7f7e4196ade58791651ee19))


### Features

* **events:** configure auth allies and QR validation ([29617fc](https://github.com/hashpass-tech/hashpass.tech/commit/29617fcba4a0071212d02e9aed054116d664fb8f))
### Release Highlights
- configure auth allies and QR validation; repair legacy email identities; improve hero contrast and title response

### Release scope
- Compared with: `v1.9.22` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- Database migrations
- Release tooling

## [1.9.22](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.21...v1.9.22) (2026-08-24)
### Released
- protect demo crawlers and showcase event allies

### Release scope
- Compared with: `v1.9.21` (the previous global release tag)

### Affected products & packages
- Mobile app
- Infrastructure

## [1.9.21](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.20...v1.9.21) (2026-08-19)


### Bug Fixes

* **mobile:** target Android 16 (API 36) to meet Google Play's new requirement ([2341c58](https://github.com/hashpass-tech/hashpass.tech/commit/2341c5852329ecc65021255f27028ccdb3364b7c))
### Release Highlights
- target Android 16 (API 36) to meet Google Play's new requirement

### Release scope
- Compared with: `v1.9.20` (the previous global release tag)

### Affected products & packages
- Shared repository changes only

## [1.9.20](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.19...v1.9.20) (2026-08-19)


### Bug Fixes

* **mobile:** stale nativeVersion silently disabled native update detection ([df73263](https://github.com/hashpass-tech/hashpass.tech/commit/df73263a7fec6e7c6488596f555b0fb85f54c59d))


### Features

* **mobile:** staged, narrated loading state for the passes wallet ([2176978](https://github.com/hashpass-tech/hashpass.tech/commit/217697894d06dcf42a117e5920818b81c6454fe5))
### Release Highlights
- staged, narrated loading state for the passes wallet; stale nativeVersion silently disabled native update detection

### Release scope
- Compared with: `v1.9.19` (the previous global release tag)

### Affected products & packages
- Mobile app
- Release tooling

## [1.9.19](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.18...v1.9.19) (2026-08-18)


### Bug Fixes

* **ci:** sdk-cli-release's package-contents check globbed both tarballs at once ([1224beb](https://github.com/hashpass-tech/hashpass.tech/commit/1224beb1c5e8139766ea615104fa3113a14116c3))


### Features

* **sdk:** add standalone CHANGELOG.md for sdk and sdk-cli, starting at 0.1.0 ([0970096](https://github.com/hashpass-tech/hashpass.tech/commit/0970096700b1cbb6fdf80dfe9c3afdd2ebcfdd52))
### Release Highlights
- add standalone CHANGELOG.md for sdk and sdk-cli, starting at 0.1.0; sdk-cli-release's package-contents check globbed both tarballs at once; rename @hashpass/sdk and @hashpass/sdk-cli to the @hashpass-tech scope

### Release scope
- Compared with: `v1.9.18` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- QR links API
- SDK
- Infrastructure
- Documentation
- Release tooling

## [1.9.18](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.17...v1.9.18) (2026-08-18)


### Bug Fixes

* **mobile:** stuck QR-approve screen, cut-off dashboard stat cards, local CORS gap ([377e58e](https://github.com/hashpass-tech/hashpass.tech/commit/377e58e847c13e86fe9fb647d6f4143c4ecc45ca))
### Release Highlights
- stuck QR-approve screen, cut-off dashboard stat cards, local CORS gap

### Release scope
- Compared with: `v1.9.17` (the previous global release tag)

### Affected products & packages
- Mobile app
- QR links API

## [1.9.17](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.16...v1.9.17) (2026-08-18)
### Released
- add standalone, unauthenticated Delete Account page; migrate legal pages off broken i18n, fix delete-account access, fix hero logo contrast

### Release scope
- Compared with: `v1.9.16` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app

## [1.9.16](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.15...v1.9.16) (2026-08-18)
### Released
- 90s wait countdown + fix deny/cancel not reaching the browser

### Release scope
- Compared with: `v1.9.15` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app

## [1.9.15](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.14...v1.9.15) (2026-08-18)
### Released
- locale race, gateway-blip resilience, and club UX polish

### Release scope
- Compared with: `v1.9.14` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- SDK

## [1.9.14](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.13...v1.9.14) (2026-08-17)
### Released
- allow web approval requests

### Release scope
- Compared with: `v1.9.13` (the previous global release tag)

### Affected products & packages
- Mobile app
- QR links API
- Infrastructure

## [1.9.13](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.12...v1.9.13) (2026-08-17)


### Bug Fixes

* **club:** the actual root cause of "This link is missing information" ([1706d42](https://github.com/hashpass-tech/hashpass.tech/commit/1706d42a677c353f25a94a8daf1b7bc3a5bc6fcb))
### Release Highlights
- the actual root cause of "This link is missing information"

### Release scope
- Compared with: `v1.9.12` (the previous global release tag)

### Affected products & packages
- Club web

## [1.9.12](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.11...v1.9.12) (2026-08-17)


### Bug Fixes

* **infra:** retry Lambda updates on ResourceConflictException ([c31468d](https://github.com/hashpass-tech/hashpass.tech/commit/c31468d5e65115353fac56a86ae64f13cda013e3))
* **infra:** wire EXPO_PUBLIC_LINKS_API_BASE_URL into the hashpass-web build ([7b8caae](https://github.com/hashpass-tech/hashpass.tech/commit/7b8caae2b8d523ff22fea6d2a83a0984b0384727))
### Release Highlights
- wire EXPO_PUBLIC_LINKS_API_BASE_URL into the hashpass-web build; retry Lambda updates on ResourceConflictException

### Release scope
- Compared with: `v1.9.11` (the previous global release tag)

### Affected products & packages
- Club web
- Infrastructure
- Documentation
- Release tooling

## [1.9.11](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.10...v1.9.11) (2026-08-17)


### Bug Fixes

* **club:** "Sign in using the web app" could open /auth/connect with no challengeId ([6879fcf](https://github.com/hashpass-tech/hashpass.tech/commit/6879fcf0bd944b537df56c415ce319989da05ffd))
* **mobile:** wire EXPO_PUBLIC_LINKS_API_BASE_URL into the Android release workflow ([bd4b87e](https://github.com/hashpass-tech/hashpass.tech/commit/bd4b87edc8df480025cfaa337e4324f18731599c))


### Features

* **infra:** wire hpass.id, hashpass.link, and hashp.link onto one QR redirect service ([99742a6](https://github.com/hashpass-tech/hashpass.tech/commit/99742a673e3f134fec56e5974ae70c8468630d34))
### Release Highlights
- wire hpass.id, hashpass.link, and hashp.link onto one QR redirect service; wire EXPO_PUBLIC_LINKS_API_BASE_URL into the Android release workflow; "Sign in using the web app" could open /auth/connect with no challengeId

### Release scope
- Compared with: `v1.9.10` (the previous global release tag)

### Affected products & packages
- Club web
- QR links API
- Infrastructure
- Release tooling

## [1.9.10](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.9...v1.9.10) (2026-08-17)


### Bug Fixes

* **club:** navbar logo/links washed out on light-mode pages without a hero ([adaee99](https://github.com/hashpass-tech/hashpass.tech/commit/adaee99b36496c00b37a4bf9c7d245288a638709))
* **club:** QR login broken in production (missing linksApiBaseUrl), replace ambiguous sign-in button with explicit web/Android choices ([07df367](https://github.com/hashpass-tech/hashpass.tech/commit/07df367e58bf26ff0f49c7a135a82c835aa28947))


### Features

* **auth:** match hashpass.club's locale when opening the connect flow ([9bc8f29](https://github.com/hashpass-tech/hashpass.tech/commit/9bc8f29cef69f4c72a336a3861489c04e8ee7ff4))
* **club:** brand the sign-in QR code the same way as the /qr showcase ([6837bd5](https://github.com/hashpass-tech/hashpass.tech/commit/6837bd5937d012ad90fad1c4a06661251468b342))
### Release Highlights
- match hashpass.club's locale when opening the connect flow; brand the sign-in QR code the same way as the /qr showcase; navbar logo/links washed out on light-mode pages without a hero; QR login broken in production (missing linksApiBaseUrl), replace ambiguous sign-in button with explicit web/Android choices

### Release scope
- Compared with: `v1.9.9` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- Documentation
- Release tooling

## [1.9.9](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.8...v1.9.9) (2026-08-17)


### Bug Fixes

* **mobile:** stop unauthenticated users from landing on the dashboard, rebuild event-info page ([a2a128a](https://github.com/hashpass-tech/hashpass.tech/commit/a2a128aeee378ce9e625725d225b49709420696c))
### Release Highlights
- stop unauthenticated users from landing on the dashboard, rebuild event-info page

### Release scope
- Compared with: `v1.9.8` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.8](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.7...v1.9.8) (2026-08-17)
### Released
- explorer stats card fixes, morphicons pilot, unified slider progress bar; annotate QRScanner onRawScan param type

### Release scope
- Compared with: `v1.9.7` (the previous global release tag)

### Affected products & packages
- Mobile app

## [1.9.7](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.6...v1.9.7) (2026-08-17)
### Released
- correct BSL/core Supabase project swap in hashpass-web's tfvars example

### Release scope
- Compared with: `v1.9.6` (the previous global release tag)

### Affected products & packages
- Infrastructure
- Documentation
- Release tooling

## [1.9.6](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.5...v1.9.6) (2026-08-16)


### Bug Fixes

* **events:** harden database ingestion rollout ([fc8e049](https://github.com/hashpass-tech/hashpass.tech/commit/fc8e0496991703a8bb2a916ee97a4521569de766))


### Features

* **events:** add database-first source ingestion ([131075e](https://github.com/hashpass-tech/hashpass.tech/commit/131075e0a753f49fe2c8ca304fd6f9334d980d5e))
### Release Highlights
- add database-first source ingestion; harden database ingestion rollout

### Release scope
- Compared with: `v1.9.5` (the previous global release tag)

### Affected products & packages
- Mobile app
- Database migrations
- Documentation
- Release tooling

## [1.9.5](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.4...v1.9.5) (2026-08-16)
### Released
- self-hosted Autodiscover responder for hashpass.tech; address 9 of 15 open CodeQL error-severity findings; add missing path filter to criptolatinfest's CodePipeline

### Release scope
- Compared with: `v1.9.4` (the previous global release tag)

### Affected products & packages
- Mobile app
- Auth
- Infrastructure
- Documentation
- Release tooling

## [1.9.4](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.3...v1.9.4) (2026-08-16)
### Released
- stop missing Supabase config from crashing the entire site

### Release scope
- Compared with: `v1.9.3` (the previous global release tag)

### Affected products & packages
- Club web
- Infrastructure
- Documentation
- Release tooling

## [1.9.3](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.2...v1.9.3) (2026-08-16)
### Released
- guard WebGL shader background against context creation failure

### Release scope
- Compared with: `v1.9.2` (the previous global release tag)

### Affected products & packages
- Club web
- Mobile app
- QR links API
- SDK
- Shared UI
- Documentation

## [1.9.2](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.0...v1.9.2) (2026-08-15)


### Bug Fixes

* align club settings control with avatar ([8edef52](https://github.com/hashpass-tech/hashpass.tech/commit/8edef52f1807262f824297dda7c0e9cec9168fe3))


### Features

* expand club experience and QR links ([39dabb3](https://github.com/hashpass-tech/hashpass.tech/commit/39dabb35ce7828d2b7c0e80ae5f5bcbd2dc6ee69))
### Release Highlights
- add QR link lifecycle controls; expand club experience and QR links; align club settings control with avatar

## [1.9.1](https://github.com/hashpass-tech/hashpass.tech/compare/v1.9.0...v1.9.1) (2026-08-15)


### Features

* expand club experience and QR links ([39dabb3](https://github.com/hashpass-tech/hashpass.tech/commit/39dabb35ce7828d2b7c0e80ae5f5bcbd2dc6ee69))





# [1.9.0](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.344...v1.9.0) (2026-08-15)


### Bug Fixes

* add missing legacy bsl_speakers columns to bsl-development ([4197bc6](https://github.com/hashpass-tech/hashpass.tech/commit/4197bc63ce235dd0ced5be0c4aa180bc8ba49a01))
* address review findings — third-party cookies, QR origin, approve race, setSession errors ([0f362a3](https://github.com/hashpass-tech/hashpass.tech/commit/0f362a3134ce7e5f027cf9cf77d7bd5d3b589f55))
* circuit-break Supabase calls and back off Realtime/polling on failures ([a27eb06](https://github.com/hashpass-tech/hashpass.tech/commit/a27eb06a0e74398f802c0f3cea608b7e2f9f9a31))
* follow transitive @hashpass/* imports in typecheck-changed sandbox ([f3e5207](https://github.com/hashpass-tech/hashpass.tech/commit/f3e520763cbef23279dcaa110307582fb587f2ea))
* make HashPass Auth resolvable in Metro/Jest and add a local dev server ([54283ee](https://github.com/hashpass-tech/hashpass.tech/commit/54283ee8f0fb3a41f27a8bd080334295e9aafe26)), closes [#191](https://github.com/hashpass-tech/hashpass.tech/issues/191) [#191](https://github.com/hashpass-tech/hashpass.tech/issues/191)
* resolve @hashpass/sdk in Jest via source, not a CI-absent dist build ([c820aff](https://github.com/hashpass-tech/hashpass.tech/commit/c820affa634669ac9c453181da6a2a35e53193a8))
* stop leaking BSL branding into other whitelabel tenants ([dc8ed4b](https://github.com/hashpass-tech/hashpass.tech/commit/dc8ed4b339e6ae1ebe552a13b458760e7a2fba54))


### Features

* add HashPass Auth (QR login) end-to-end ([1c09c10](https://github.com/hashpass-tech/hashpass.tech/commit/1c09c10a860860823d48bc50956066c0207d39d1)), closes [#189](https://github.com/hashpass-tech/hashpass.tech/issues/189)
* auto-provision criptolatinfest general pass on signup ([1629191](https://github.com/hashpass-tech/hashpass.tech/commit/16291916f40cdcb6d96e39ad2b6bfdf7c6f94c2a))
* **event-ingestion:** add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration ([#185](https://github.com/hashpass-tech/hashpass.tech/issues/185)) ([df632a3](https://github.com/hashpass-tech/hashpass.tech/commit/df632a338579aa38481c621b2f2912db71a6d13a))
* onboard CriptoLatinFest as a demo-mode tenant ([624c6ca](https://github.com/hashpass-tech/hashpass.tech/commit/624c6ca5652b537cbe91f160a62d038ada218da6))
### Release Highlights
- expand club experience and QR links

## [1.9.0] - 2026-08-15

### Released
- add HashPass Auth (QR login) end-to-end; expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; address review findings — third-party cookies, QR origin, approve race, setSession errors; resolve @hashpass/sdk in Jest via source, not a CI-absent dist build; make HashPass Auth resolvable in Metro/Jest and add a local dev server; update tests and docs for the split patches/*/*.patch glob; untrack accidentally-committed assets/ again; repoint patches/*.patch globs at the new split layout; point stale artifacts/openproof and patches refs at new paths; untrack accidentally-committed unrelated in-progress files; handle squash/rebase merges in release-tag-on-merge sync; reconcile discovery-scope edge cases, add coverage; annotate WalletPass callback param for isolated typecheck; crash on brand-mark tap, tenant pass/event leakage; fail fast for unavailable EC2 release runner; isolate tenant event integrations; show event reload feedback; hide landing event banner ctas; render event reload glyph; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants

### Technical Details
- Version: 1.9.0
- Release Type: stable
- Build Number: 202608150149
- Release Date: 2026-08-15T01:49:47.754Z


## [1.8.344](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.343...v1.8.344) (2026-08-14)


### Bug Fixes

* add missing legacy bsl_speakers columns to bsl-development ([4197bc6](https://github.com/hashpass-tech/hashpass.tech/commit/4197bc63ce235dd0ced5be0c4aa180bc8ba49a01))
* circuit-break Supabase calls and back off Realtime/polling on failures ([a27eb06](https://github.com/hashpass-tech/hashpass.tech/commit/a27eb06a0e74398f802c0f3cea608b7e2f9f9a31))
* follow transitive @hashpass/* imports in typecheck-changed sandbox ([f3e5207](https://github.com/hashpass-tech/hashpass.tech/commit/f3e520763cbef23279dcaa110307582fb587f2ea))
* stop leaking BSL branding into other whitelabel tenants ([dc8ed4b](https://github.com/hashpass-tech/hashpass.tech/commit/dc8ed4b339e6ae1ebe552a13b458760e7a2fba54))


### Features

* auto-provision criptolatinfest general pass on signup ([1629191](https://github.com/hashpass-tech/hashpass.tech/commit/16291916f40cdcb6d96e39ad2b6bfdf7c6f94c2a))
* **event-ingestion:** add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration ([#185](https://github.com/hashpass-tech/hashpass.tech/issues/185)) ([df632a3](https://github.com/hashpass-tech/hashpass.tech/commit/df632a338579aa38481c621b2f2912db71a6d13a))
* onboard CriptoLatinFest as a demo-mode tenant ([624c6ca](https://github.com/hashpass-tech/hashpass.tech/commit/624c6ca5652b537cbe91f160a62d038ada218da6))
### Release Highlights
- expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; repoint patches/*.patch globs at the new split layout; point stale artifacts/openproof and patches refs at new paths; untrack accidentally-committed unrelated in-progress files; handle squash/rebase merges in release-tag-on-merge sync; reconcile discovery-scope edge cases, add coverage; annotate WalletPass callback param for isolated typecheck; crash on brand-mark tap, tenant pass/event leakage; fail fast for unavailable EC2 release runner; isolate tenant event integrations; show event reload feedback; hide landing event banner ctas; render event reload glyph; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants

## [1.8.343](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.342...v1.8.343) (2026-08-14)


### Bug Fixes

* add missing legacy bsl_speakers columns to bsl-development ([4197bc6](https://github.com/hashpass-tech/hashpass.tech/commit/4197bc63ce235dd0ced5be0c4aa180bc8ba49a01))
* circuit-break Supabase calls and back off Realtime/polling on failures ([a27eb06](https://github.com/hashpass-tech/hashpass.tech/commit/a27eb06a0e74398f802c0f3cea608b7e2f9f9a31))
* follow transitive @hashpass/* imports in typecheck-changed sandbox ([f3e5207](https://github.com/hashpass-tech/hashpass.tech/commit/f3e520763cbef23279dcaa110307582fb587f2ea))
* stop leaking BSL branding into other whitelabel tenants ([dc8ed4b](https://github.com/hashpass-tech/hashpass.tech/commit/dc8ed4b339e6ae1ebe552a13b458760e7a2fba54))


### Features

* auto-provision criptolatinfest general pass on signup ([1629191](https://github.com/hashpass-tech/hashpass.tech/commit/16291916f40cdcb6d96e39ad2b6bfdf7c6f94c2a))
* **event-ingestion:** add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration ([#185](https://github.com/hashpass-tech/hashpass.tech/issues/185)) ([df632a3](https://github.com/hashpass-tech/hashpass.tech/commit/df632a338579aa38481c621b2f2912db71a6d13a))
* onboard CriptoLatinFest as a demo-mode tenant ([624c6ca](https://github.com/hashpass-tech/hashpass.tech/commit/624c6ca5652b537cbe91f160a62d038ada218da6))
### Release Highlights
- expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; handle squash/rebase merges in release-tag-on-merge sync; reconcile discovery-scope edge cases, add coverage; annotate WalletPass callback param for isolated typecheck; crash on brand-mark tap, tenant pass/event leakage; fail fast for unavailable EC2 release runner; isolate tenant event integrations; show event reload feedback; hide landing event banner ctas; render event reload glyph; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants

## [1.8.342](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.341...v1.8.342) (2026-08-14)


### Bug Fixes

* add missing legacy bsl_speakers columns to bsl-development ([4197bc6](https://github.com/hashpass-tech/hashpass.tech/commit/4197bc63ce235dd0ced5be0c4aa180bc8ba49a01))
* circuit-break Supabase calls and back off Realtime/polling on failures ([a27eb06](https://github.com/hashpass-tech/hashpass.tech/commit/a27eb06a0e74398f802c0f3cea608b7e2f9f9a31))
* follow transitive @hashpass/* imports in typecheck-changed sandbox ([f3e5207](https://github.com/hashpass-tech/hashpass.tech/commit/f3e520763cbef23279dcaa110307582fb587f2ea))
* stop leaking BSL branding into other whitelabel tenants ([dc8ed4b](https://github.com/hashpass-tech/hashpass.tech/commit/dc8ed4b339e6ae1ebe552a13b458760e7a2fba54))


### Features

* auto-provision criptolatinfest general pass on signup ([1629191](https://github.com/hashpass-tech/hashpass.tech/commit/16291916f40cdcb6d96e39ad2b6bfdf7c6f94c2a))
* **event-ingestion:** add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration ([#185](https://github.com/hashpass-tech/hashpass.tech/issues/185)) ([df632a3](https://github.com/hashpass-tech/hashpass.tech/commit/df632a338579aa38481c621b2f2912db71a6d13a))
* onboard CriptoLatinFest as a demo-mode tenant ([624c6ca](https://github.com/hashpass-tech/hashpass.tech/commit/624c6ca5652b537cbe91f160a62d038ada218da6))
### Release Highlights
- expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; annotate WalletPass callback param for isolated typecheck; crash on brand-mark tap, tenant pass/event leakage; fail fast for unavailable EC2 release runner; isolate tenant event integrations; show event reload feedback; hide landing event banner ctas; render event reload glyph; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants

## [1.8.341](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.340...v1.8.341) (2026-08-14)


### Bug Fixes

* add missing legacy bsl_speakers columns to bsl-development ([4197bc6](https://github.com/hashpass-tech/hashpass.tech/commit/4197bc63ce235dd0ced5be0c4aa180bc8ba49a01))
* circuit-break Supabase calls and back off Realtime/polling on failures ([a27eb06](https://github.com/hashpass-tech/hashpass.tech/commit/a27eb06a0e74398f802c0f3cea608b7e2f9f9a31))
* follow transitive @hashpass/* imports in typecheck-changed sandbox ([f3e5207](https://github.com/hashpass-tech/hashpass.tech/commit/f3e520763cbef23279dcaa110307582fb587f2ea))
* stop leaking BSL branding into other whitelabel tenants ([dc8ed4b](https://github.com/hashpass-tech/hashpass.tech/commit/dc8ed4b339e6ae1ebe552a13b458760e7a2fba54))


### Features

* auto-provision criptolatinfest general pass on signup ([1629191](https://github.com/hashpass-tech/hashpass.tech/commit/16291916f40cdcb6d96e39ad2b6bfdf7c6f94c2a))
* **event-ingestion:** add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration ([#185](https://github.com/hashpass-tech/hashpass.tech/issues/185)) ([df632a3](https://github.com/hashpass-tech/hashpass.tech/commit/df632a338579aa38481c621b2f2912db71a6d13a))
* onboard CriptoLatinFest as a demo-mode tenant ([624c6ca](https://github.com/hashpass-tech/hashpass.tech/commit/624c6ca5652b537cbe91f160a62d038ada218da6))
### Release Highlights
- expand global event discovery; auto-provision criptolatinfest general pass on signup; add reusable event ingestion package + PKRR (Hash Poker Room) adapter and landing integration (#185); onboard CriptoLatinFest as a demo-mode tenant; add missing legacy bsl_speakers columns to bsl-development; follow transitive @hashpass/* imports in typecheck-changed sandbox; circuit-break Supabase calls and back off Realtime/polling on failures; stop leaking BSL branding into other whitelabel tenants

## [1.8.340](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.339...v1.8.340) (2026-08-13)


### Features

* secure event room chat and presence ([1ba0498](https://github.com/hashpass-tech/hashpass.tech/commit/1ba0498099083f9473e0712379ab8b2c474cc904))
### Release Highlights
- secure event room chat and presence

## [1.8.339](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.338...v1.8.339) (2026-08-13)


### Bug Fixes

* secure pass provisioning and explorer filters ([997a04f](https://github.com/hashpass-tech/hashpass.tech/commit/997a04fb17f7040958c41fa4969e2dd82837e1c1))
### Release Highlights
- secure pass provisioning and explorer filters

## [1.8.338](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.337...v1.8.338) (2026-08-13)


### Features

* rework explorer and harden pass backend ([79ecc3f](https://github.com/hashpass-tech/hashpass.tech/commit/79ecc3f8c8e7e8fabbcd05058644b34cdf285da3))
### Release Highlights
- rework explorer and harden pass backend

## [1.8.337](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.336...v1.8.337) (2026-08-12)


### Bug Fixes

* **bsl-target:** revert timeout_in_minutes, invalid for Build-category actions ([9f52433](https://github.com/hashpass-tech/hashpass.tech/commit/9f524338387fcc2d0a7554e5e7a61ebe6b52f79b))
* **db:** drop 8 confirmed-dead tables from core prod, BSL prod, and dev ([95c0270](https://github.com/hashpass-tech/hashpass.tech/commit/95c027054b02516b76c0ee521925dba03a105e6d))
* **db:** enable RLS on legacy directus_* tables in dev ([fb21f47](https://github.com/hashpass-tech/hashpass.tech/commit/fb21f47c9e269e80002a30569c4d1ca2fe0a061c))
* **db:** restore dev's meeting_chat_messages RLS + fix root-cause meetings gap ([cb7d5d6](https://github.com/hashpass-tech/hashpass.tech/commit/cb7d5d6f41f16a2b5c784e1baa32dfbc27b4124d)), closes [#168](https://github.com/hashpass-tech/hashpass.tech/issues/168)
* **dev-tooling:** fix club-web dev:all 404 caused by symlinked app dir ([e777ec6](https://github.com/hashpass-tech/hashpass.tech/commit/e777ec6f313eb6c6a585b90dcb90044669cf77c2))
* **docs:** use the same favicon as the HASHPASS mobile app ([16a359c](https://github.com/hashpass-tech/hashpass.tech/commit/16a359c981753e431ea009f8b4988f7adef52996))
* generate OpenProof binary assets outside git ([#178](https://github.com/hashpass-tech/hashpass.tech/issues/178)) ([b49ed71](https://github.com/hashpass-tech/hashpass.tech/commit/b49ed715f361a387ea70c05ed7edb9889164b181))
* **infra:** sync core's own SUPABASE_SERVICE_ROLE_KEY on every deploy ([90cef7d](https://github.com/hashpass-tech/hashpass.tech/commit/90cef7db56cd61a5951654fc0eb5ebe149b813c2))
* **openproof:** address codex review + add real logo/brand assets to video ([e03b7e9](https://github.com/hashpass-tech/hashpass.tech/commit/e03b7e96d1a6dd5bfdd5495825f5f6039f0a35c8))
* **openproof:** fix stray divider bar bleeding into badge and dropdown rows ([06c30c0](https://github.com/hashpass-tech/hashpass.tech/commit/06c30c09088635bc50dd536ca6f7d58fc246c86c))
* **openproof:** match the language dropdown to landing's Navbar exactly ([1a476bc](https://github.com/hashpass-tech/hashpass.tech/commit/1a476bcaf3e2b41060170a27156c99dce7186fa4))
* **openproof:** serve the walkthrough video from S3 instead of a gitignored local path ([ba96233](https://github.com/hashpass-tech/hashpass.tech/commit/ba962331ea2536405f6913a35f5902ac281646cf))
* **openproof:** visible logo, proper ARKIV badge, real video embed, generic event names ([0196c30](https://github.com/hashpass-tech/hashpass.tech/commit/0196c3043dc340ae0fa3758915951b2ccd5e85a0))


### Features

* **openproof-video:** add icon badges to all label cards; fix aliased-import stub bug ([b0cc90b](https://github.com/hashpass-tech/hashpass.tech/commit/b0cc90be5e099d5cbef7aabfb454793efce49836))
* **openproof-video:** add real narration audio and audio-validated subtitle timing ([f22dcec](https://github.com/hashpass-tech/hashpass.tech/commit/f22dcec7adbf8560d58f548ecfd8b0e8a3d03c47))
* **openproof-video:** upgrade internal diagram animations ([a6aee73](https://github.com/hashpass-tech/hashpass.tech/commit/a6aee739f352760b3b4a5d26b8e770510ed003a3))
* **openproof:** translate the page into all 6 locales, add language + theme controls ([170045c](https://github.com/hashpass-tech/hashpass.tech/commit/170045c897be2d45be67f66a88487fdfbccc7ffa))
### Release Highlights
- upgrade internal diagram animations; translate the page into all 6 locales, add language + theme controls; add real narration audio and audio-validated subtitle timing; add icon badges to all label cards; fix aliased-import stub bug; restore dev's meeting_chat_messages RLS + fix root-cause meetings gap; drop 8 confirmed-dead tables from core prod, BSL prod, and dev; enable RLS on legacy directus_* tables in dev; fix stray divider bar bleeding into badge and dropdown rows; match the language dropdown to landing's Navbar exactly; serve the walkthrough video from S3 instead of a gitignored local path; visible logo, proper ARKIV badge, real video embed, generic event names; fix club-web dev:all 404 caused by symlinked app dir; address codex review + add real logo/brand assets to video; generate OpenProof binary assets outside git (#178); use the same favicon as the HASHPASS mobile app; sync core's own SUPABASE_SERVICE_ROLE_KEY on every deploy; revert timeout_in_minutes, invalid for Build-category actions

## [1.8.336](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.335...v1.8.336) (2026-08-10)


### Bug Fixes

* **bsl-target:** revert timeout_in_minutes, invalid for Build-category actions ([9f52433](https://github.com/hashpass-tech/hashpass.tech/commit/9f524338387fcc2d0a7554e5e7a61ebe6b52f79b))
* **dev-tooling:** fix club-web dev:all 404 caused by symlinked app dir ([e777ec6](https://github.com/hashpass-tech/hashpass.tech/commit/e777ec6f313eb6c6a585b90dcb90044669cf77c2))
* **docs:** use the same favicon as the HASHPASS mobile app ([16a359c](https://github.com/hashpass-tech/hashpass.tech/commit/16a359c981753e431ea009f8b4988f7adef52996))
* generate OpenProof binary assets outside git ([#178](https://github.com/hashpass-tech/hashpass.tech/issues/178)) ([b49ed71](https://github.com/hashpass-tech/hashpass.tech/commit/b49ed715f361a387ea70c05ed7edb9889164b181))
* **infra:** sync core's own SUPABASE_SERVICE_ROLE_KEY on every deploy ([90cef7d](https://github.com/hashpass-tech/hashpass.tech/commit/90cef7db56cd61a5951654fc0eb5ebe149b813c2))
* **openproof:** address codex review + add real logo/brand assets to video ([e03b7e9](https://github.com/hashpass-tech/hashpass.tech/commit/e03b7e96d1a6dd5bfdd5495825f5f6039f0a35c8))
* **openproof:** fix stray divider bar bleeding into badge and dropdown rows ([06c30c0](https://github.com/hashpass-tech/hashpass.tech/commit/06c30c09088635bc50dd536ca6f7d58fc246c86c))
* **openproof:** match the language dropdown to landing's Navbar exactly ([1a476bc](https://github.com/hashpass-tech/hashpass.tech/commit/1a476bcaf3e2b41060170a27156c99dce7186fa4))
* **openproof:** serve the walkthrough video from S3 instead of a gitignored local path ([ba96233](https://github.com/hashpass-tech/hashpass.tech/commit/ba962331ea2536405f6913a35f5902ac281646cf))
* **openproof:** visible logo, proper ARKIV badge, real video embed, generic event names ([0196c30](https://github.com/hashpass-tech/hashpass.tech/commit/0196c3043dc340ae0fa3758915951b2ccd5e85a0))


### Features

* **openproof-video:** add icon badges to all label cards; fix aliased-import stub bug ([b0cc90b](https://github.com/hashpass-tech/hashpass.tech/commit/b0cc90be5e099d5cbef7aabfb454793efce49836))
* **openproof-video:** add real narration audio and audio-validated subtitle timing ([f22dcec](https://github.com/hashpass-tech/hashpass.tech/commit/f22dcec7adbf8560d58f548ecfd8b0e8a3d03c47))
* **openproof-video:** upgrade internal diagram animations ([a6aee73](https://github.com/hashpass-tech/hashpass.tech/commit/a6aee739f352760b3b4a5d26b8e770510ed003a3))
* **openproof:** translate the page into all 6 locales, add language + theme controls ([170045c](https://github.com/hashpass-tech/hashpass.tech/commit/170045c897be2d45be67f66a88487fdfbccc7ffa))
### Release Highlights
- upgrade internal diagram animations; translate the page into all 6 locales, add language + theme controls; add real narration audio and audio-validated subtitle timing; add icon badges to all label cards; fix aliased-import stub bug; fix stray divider bar bleeding into badge and dropdown rows; match the language dropdown to landing's Navbar exactly; serve the walkthrough video from S3 instead of a gitignored local path; visible logo, proper ARKIV badge, real video embed, generic event names; fix club-web dev:all 404 caused by symlinked app dir; address codex review + add real logo/brand assets to video; generate OpenProof binary assets outside git (#178); use the same favicon as the HASHPASS mobile app; sync core's own SUPABASE_SERVICE_ROLE_KEY on every deploy; revert timeout_in_minutes, invalid for Build-category actions

## [1.8.335](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.334...v1.8.335) (2026-08-10)


### Bug Fixes

* **bsl-target:** revert timeout_in_minutes, invalid for Build-category actions ([9f52433](https://github.com/hashpass-tech/hashpass.tech/commit/9f524338387fcc2d0a7554e5e7a61ebe6b52f79b))
* **docs:** use the same favicon as the HASHPASS mobile app ([16a359c](https://github.com/hashpass-tech/hashpass.tech/commit/16a359c981753e431ea009f8b4988f7adef52996))
* generate OpenProof binary assets outside git ([#178](https://github.com/hashpass-tech/hashpass.tech/issues/178)) ([b49ed71](https://github.com/hashpass-tech/hashpass.tech/commit/b49ed715f361a387ea70c05ed7edb9889164b181))
* **infra:** sync core's own SUPABASE_SERVICE_ROLE_KEY on every deploy ([90cef7d](https://github.com/hashpass-tech/hashpass.tech/commit/90cef7db56cd61a5951654fc0eb5ebe149b813c2))
### Release Highlights
- generate OpenProof binary assets outside git (#178); use the same favicon as the HASHPASS mobile app; sync core's own SUPABASE_SERVICE_ROLE_KEY on every deploy; revert timeout_in_minutes, invalid for Build-category actions

## [1.8.334](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.333...v1.8.334) (2026-08-06)


### Bug Fixes

* **config:** correct tenant Supabase refs enforced by propagate-env/sync-env ([60f188d](https://github.com/hashpass-tech/hashpass.tech/commit/60f188daa2ffec6476650a60313508daeaaf1c48))
* **db:** make migration history bootstrappable from a blank database ([524bb3b](https://github.com/hashpass-tech/hashpass.tech/commit/524bb3b5887c5783f622b55748fb99781efde948))


### Features

* **web-app:** smart app-open fallback in SignInModal; fix dev-site OOM ([c6a305f](https://github.com/hashpass-tech/hashpass.tech/commit/c6a305fc24e13539122bef49dc603794891166d5))
### Release Highlights
- smart app-open fallback in SignInModal; fix dev-site OOM; correct tenant Supabase refs enforced by propagate-env/sync-env; make migration history bootstrappable from a blank database

## [1.8.333](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.332...v1.8.333) (2026-08-06)
### Released
- Version 1.8.333 release

## [1.8.332](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.331...v1.8.332) (2026-08-06)


### Bug Fixes

* **bsl:** deploy dev site through hybrid build ([6fcfe79](https://github.com/hashpass-tech/hashpass.tech/commit/6fcfe7905b73feb95316d096c2fc4023942ae125))
* **email:** fall back to primary sender when Infisical resolution throws ([432c5ea](https://github.com/hashpass-tech/hashpass.tech/commit/432c5ea6267f165a3a477a88750ecf2a68bb0f31))
### Release Highlights
- fall back to primary sender when Infisical resolution throws; deploy dev site through hybrid build

## [1.8.331](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.330...v1.8.331) (2026-08-06)


### Bug Fixes

* **infra:** guard fallback worker bootstrap payloads ([6890bad](https://github.com/hashpass-tech/hashpass.tech/commit/6890bad5a3a61ba195647a190922b0a69dfb97a5))


### Features

* **infra:** make dev BSL CodeBuild primary ([4b264a4](https://github.com/hashpass-tech/hashpass.tech/commit/4b264a4b8765ebde81037b9a63f4788aedc5c6b6))
* **infra:** promote HashPass builds to CodeBuild ([4c88cc5](https://github.com/hashpass-tech/hashpass.tech/commit/4c88cc5d02b3bdd91be13a42d226e9522cbca501))
* **infra:** stage HashPass dev builds on CodeBuild ([c84616e](https://github.com/hashpass-tech/hashpass.tech/commit/c84616e1e853c6b5c45290e1d8e51421b4ea0c02))
### Release Highlights
- promote HashPass builds to CodeBuild; stage HashPass dev builds on CodeBuild; make dev BSL CodeBuild primary; guard fallback worker bootstrap payloads

## [1.8.330](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.329...v1.8.330) (2026-08-06)


### Bug Fixes

* **infra:** require approval for persistent workers ([518843c](https://github.com/hashpass-tech/hashpass.tech/commit/518843ce7581ab9e9586125422a31f322ae72449))
* **infra:** stop idle BSL build workers ([145dd98](https://github.com/hashpass-tech/hashpass.tech/commit/145dd98f9a527c6a3fa536ebb3a9c2bc818492e0))
* **infra:** throttle public API traffic ([3f6d384](https://github.com/hashpass-tech/hashpass.tech/commit/3f6d384174e208bf1bfd0ded4f2bf512095d4fd8))
### Release Highlights
- stop idle BSL build workers; require approval for persistent workers; throttle public API traffic

## [1.8.329](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.328...v1.8.329) (2026-08-06)


### Bug Fixes

* **auth:** fast-path the Supabase bridge for returning users ([80d098e](https://github.com/hashpass-tech/hashpass.tech/commit/80d098e671ea008d62e4375010640b1d608b35da))
* **mobile:** add missing index.docs.gettingStarted.seeDemo translation ([06cd0a2](https://github.com/hashpass-tech/hashpass.tech/commit/06cd0a2fa22754823a519fd24ea9ca54fc569e42))
### Release Highlights
- fast-path the Supabase bridge for returning users; add missing index.docs.gettingStarted.seeDemo translation

## [1.8.328](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.327...v1.8.328) (2026-08-06)


### Bug Fixes

* **email:** avoid closure-narrowing false positive on welcome logo cache ([1a1a783](https://github.com/hashpass-tech/hashpass.tech/commit/1a1a783d7f3e2882ccdadc6eacfca2829d81993b))
* **tools:** typecheck-changed.mjs against each package's own tsconfig ([a6fb1d3](https://github.com/hashpass-tech/hashpass.tech/commit/a6fb1d3394589864703f7b927670b1b0a38d0fe3))


### Features

* **email:** dual-sender welcome email + Infisical-backed secondary secrets ([90363f8](https://github.com/hashpass-tech/hashpass.tech/commit/90363f8dc805b76ba53020294e720b99b0e3d4d7))
### Release Highlights
- dual-sender welcome email + Infisical-backed secondary secrets; avoid closure-narrowing false positive on welcome logo cache; typecheck-changed.mjs against each package's own tsconfig

## [1.8.327](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.326...v1.8.327) (2026-08-06)
### Released
- refine Club hero and install flow

## [1.8.326](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.325...v1.8.326) (2026-08-05)


### Bug Fixes

* **agenda:** map live timer icon on web ([e804c59](https://github.com/hashpass-tech/hashpass.tech/commit/e804c59d31a0e3a253ce4b0400ac3ce0212084f7))
### Release Highlights
- map live timer icon on web

## [1.8.325](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.324...v1.8.325) (2026-08-05)


### Bug Fixes

* **landing:** keep brand logo readable in light mode ([dcffb8f](https://github.com/hashpass-tech/hashpass.tech/commit/dcffb8f755091374064357a6826f34a880f5dd1d))
### Release Highlights
- keep brand logo readable in light mode

## [1.8.324](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.323...v1.8.324) (2026-08-05)


### Bug Fixes

* **native:** restore pass and schedule flows ([6b281f6](https://github.com/hashpass-tech/hashpass.tech/commit/6b281f6b576e9c35b1e509945d142e97b95de57f))
### Release Highlights
- restore pass and schedule flows

## [1.8.323](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.322...v1.8.323) (2026-08-04)


### Bug Fixes

* **admin-passes:** fill responsive table and reload ([ed689f9](https://github.com/hashpass-tech/hashpass.tech/commit/ed689f9b3a4f43de3179bdea0d2b45c10a24f7d9))
### Release Highlights
- fill responsive table and reload

## [1.8.322](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.321...v1.8.322) (2026-08-04)


### Bug Fixes

* **admin:** persist and refresh pass edits ([3d402d3](https://github.com/hashpass-tech/hashpass.tech/commit/3d402d33efa4488355642bcaf50a9e827e456b0f))
### Release Highlights
- persist and refresh pass edits

## [1.8.321](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.320...v1.8.321) (2026-08-04)


### Bug Fixes

* **admin:** select BSL project for local event APIs ([d13e97b](https://github.com/hashpass-tech/hashpass.tech/commit/d13e97b8aa3e9bba8885bec2940e67708bb99aef))
### Release Highlights
- select BSL project for local event APIs

## [1.8.320](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.319...v1.8.320) (2026-08-04)


### Bug Fixes

* **home:** keep hero wordmark high contrast ([5bc9105](https://github.com/hashpass-tech/hashpass.tech/commit/5bc910595e9fdf1c7d9382b19c5e53690a6de630))
* **home:** map hero to white wordmark asset ([7277fcf](https://github.com/hashpass-tech/hashpass.tech/commit/7277fcff8dd7107aeb22e45cfa0148073e605899))
* **home:** use red-accent white hero logo ([baa99d8](https://github.com/hashpass-tech/hashpass.tech/commit/baa99d858e02d3e87dbb1538ddd2af9227107750))
* **home:** use white hero wordmark in light mode ([20174b0](https://github.com/hashpass-tech/hashpass.tech/commit/20174b08420f224c11602052ed337dbeb05fe946))
* **web:** bundle landing carousel logos ([28fb177](https://github.com/hashpass-tech/hashpass.tech/commit/28fb177f9476bad40d3ee5be4f19adafdb66a073))
### Release Highlights
- use red-accent white hero logo; map hero to white wordmark asset; keep hero wordmark high contrast; use white hero wordmark in light mode; bundle landing carousel logos

## [1.8.319](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.318...v1.8.319) (2026-08-04)


### Bug Fixes

* **chile2026:** remove stale placeholder workshop items from agenda ([e43f0b7](https://github.com/hashpass-tech/hashpass.tech/commit/e43f0b7dc6e7e4c8799aa383ca9ac947a2e98158))
* **mobile:** agenda confirm/unconfirm read-write identity mismatch + UX ([21435c4](https://github.com/hashpass-tech/hashpass.tech/commit/21435c4b47d502aba60ffc461f18716b671c756b))
* **mobile:** agenda times rendered in wrong timezone; sync chile2026 data ([431e307](https://github.com/hashpass-tech/hashpass.tech/commit/431e3073fc58fda42abbdba25829da9a500286c5))
* **mobile:** My Schedule collapse toggle, search auto-expand, sticky share ([916b720](https://github.com/hashpass-tech/hashpass.tech/commit/916b7205e59a11bec966586930d84f4cebb89a35))
* **mobile:** stop My Schedule suggestions bleeding one item across hours ([f348a33](https://github.com/hashpass-tech/hashpass.tech/commit/f348a337b298e1011eaab5304100bb8641cd12ea))
* **mobile:** translate CONFIRMED/TENTATIVE badge on My Schedule cards ([32ead37](https://github.com/hashpass-tech/hashpass.tech/commit/32ead37e5448c41102141daa745a90bb50876781))


### Features

* **mobile:** "Share my day" live schedule link ([f79fbf9](https://github.com/hashpass-tech/hashpass.tech/commit/f79fbf9565368d96dddd66f92b17897d573f0f99))
* **mobile:** add "View in agenda" link on My Schedule item cards ([aff1196](https://github.com/hashpass-tech/hashpass.tech/commit/aff119675c53da3e75dda51732f43d599b1dd1c5))
* **mobile:** add Collapse all button to My Schedule ([0f30c7d](https://github.com/hashpass-tech/hashpass.tech/commit/0f30c7d44abf968def9812764dd26885e56afccc))
* **mobile:** add refresh button to Event Agenda screen ([d819a35](https://github.com/hashpass-tech/hashpass.tech/commit/d819a350e71817891cc68e4199b402df03241d44))
* **mobile:** agenda type legend, My Schedule status filter, meeting-request link, favorites counter ([13ffafc](https://github.com/hashpass-tech/hashpass.tech/commit/13ffafc63b3cf9de3ec6bff6482e5ba89362ea4a))
* **mobile:** branded per-day shareable agenda image + full share sheet ([f68fa3d](https://github.com/hashpass-tech/hashpass.tech/commit/f68fa3d04e082d3c6a215194a7a8dd0407852246))
* **mobile:** consistent My Schedule cards + search, translate type badges ([52be1d9](https://github.com/hashpass-tech/hashpass.tech/commit/52be1d995c139055fe7e14d7de68662d123da252))
* **mobile:** refine shareable agenda workflow ([0cf85a6](https://github.com/hashpass-tech/hashpass.tech/commit/0cf85a6f0efe356f724ff539196b7369a838f3bf))
### Release Highlights
- refine shareable agenda workflow; branded per-day shareable agenda image + full share sheet; "Share my day" live schedule link; agenda type legend, My Schedule status filter, meeting-request link, favorites counter; consistent My Schedule cards + search, translate type badges; add "View in agenda" link on My Schedule item cards; add refresh button to Event Agenda screen; add Collapse all button to My Schedule; My Schedule collapse toggle, search auto-expand, sticky share; translate CONFIRMED/TENTATIVE badge on My Schedule cards; agenda times rendered in wrong timezone; sync chile2026 data; stop My Schedule suggestions bleeding one item across hours; remove stale placeholder workshop items from agenda; agenda confirm/unconfirm read-write identity mismatch + UX

## [1.8.318](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.317...v1.8.318) (2026-08-04)


### Bug Fixes

* **mobile:** distinguish "no auth payload" from "exchange failed" in magic-link errors ([7315726](https://github.com/hashpass-tech/hashpass.tech/commit/7315726a12c4c56741c654e66bcfb2805e23d884))
### Release Highlights
- distinguish "no auth payload" from "exchange failed" in magic-link errors

## [1.8.317](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.316...v1.8.317) (2026-08-04)


### Bug Fixes

* **mobile:** stop mislabeling web update-checks as Play Store, add a real native update modal ([bc5f900](https://github.com/hashpass-tech/hashpass.tech/commit/bc5f900429b6ec3c8a8b6ebe51f902b8ad4484c5))
### Release Highlights
- stop mislabeling web update-checks as Play Store, add a real native update modal

## [1.8.316](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.315...v1.8.316) (2026-08-04)


### Bug Fixes

* **mobile:** make /demo publicly reachable on both hashpass.tech and bsl.hashpass.tech ([6d74472](https://github.com/hashpass-tech/hashpass.tech/commit/6d74472d73c6925ca7114cca3495e86a37e6e9a8))
### Release Highlights
- make /demo publicly reachable on both hashpass.tech and bsl.hashpass.tech

## [1.8.315](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.314...v1.8.315) (2026-08-03)
### Released
- redirect immediately after logout

## [1.8.314](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.313...v1.8.314) (2026-08-03)


### Features

* add admin matchmaking and email campaigns ([e38a6f7](https://github.com/hashpass-tech/hashpass.tech/commit/e38a6f7cc354609e9e5c85dd62186bf69deef067))
### Release Highlights
- add admin matchmaking and email campaigns

## [1.8.313](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.312...v1.8.313) (2026-08-03)


### Bug Fixes

* **mobile:** configure Lingui version translations ([e0f10ea](https://github.com/hashpass-tech/hashpass.tech/commit/e0f10ea15dd80faa09365c5632d5a607f7e09744))
### Release Highlights
- brand event emails with regional BSL logos; configure Lingui version translations; publish email branding assets reliably

## [1.8.312](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.309...v1.8.312) (2026-08-03)


### Bug Fixes

* retain meeting request identity resolution ([8eb3b3a](https://github.com/hashpass-tech/hashpass.tech/commit/8eb3b3a0867f9902734f19e4b6673c3d33a1e0b2))
* use dedicated transactional email provider ([17d79d6](https://github.com/hashpass-tech/hashpass.tech/commit/17d79d6a047dcad7d6dd5041dbef1239c90a775d))


### Features

* refresh notifications and email meeting updates ([1f9995a](https://github.com/hashpass-tech/hashpass.tech/commit/1f9995afd05d1c15c2aa49d8a3c06022f372938b))
### Release Highlights
- notify both meeting participants by email; organize notifications by inbox; add emoji chat composer; end-to-end encrypted persistent meeting chat, replacing broadcast-only messaging; escalate critical notifications by email; per-day tabs in the meeting slot picker; refresh notifications and email meeting updates; refresh chats from live broadcasts; submit web chat messages on enter; deliver meeting chats in realtime; show current speaker request status; safely sync transactional mail settings; deliver meeting emails reliably; support critical email template previews; use dedicated transactional email provider; retain meeting request identity resolution

## [1.8.311](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.309...v1.8.311) (2026-08-03)


### Bug Fixes

* retain meeting request identity resolution ([8eb3b3a](https://github.com/hashpass-tech/hashpass.tech/commit/8eb3b3a0867f9902734f19e4b6673c3d33a1e0b2))
* use dedicated transactional email provider ([17d79d6](https://github.com/hashpass-tech/hashpass.tech/commit/17d79d6a047dcad7d6dd5041dbef1239c90a775d))


### Features

* refresh notifications and email meeting updates ([1f9995a](https://github.com/hashpass-tech/hashpass.tech/commit/1f9995afd05d1c15c2aa49d8a3c06022f372938b))
### Release Highlights
- organize notifications by inbox; add emoji chat composer; end-to-end encrypted persistent meeting chat, replacing broadcast-only messaging; escalate critical notifications by email; per-day tabs in the meeting slot picker; refresh notifications and email meeting updates; refresh chats from live broadcasts; submit web chat messages on enter; deliver meeting chats in realtime; show current speaker request status; safely sync transactional mail settings; deliver meeting emails reliably; support critical email template previews; use dedicated transactional email provider; retain meeting request identity resolution

## [1.8.310](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.309...v1.8.310) (2026-08-02)


### Bug Fixes

* retain meeting request identity resolution ([8eb3b3a](https://github.com/hashpass-tech/hashpass.tech/commit/8eb3b3a0867f9902734f19e4b6673c3d33a1e0b2))


### Features

* refresh notifications and email meeting updates ([1f9995a](https://github.com/hashpass-tech/hashpass.tech/commit/1f9995afd05d1c15c2aa49d8a3c06022f372938b))
### Release Highlights
- refresh notifications and email meeting updates; retain meeting request identity resolution

## [1.8.309](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.308...v1.8.309) (2026-08-02)
### Released
- repair the meeting-booking pipeline end to end, add decline reason

## [1.8.308](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.307...v1.8.308) (2026-08-02)


### Features

* improve admin pass and user management ([e18f648](https://github.com/hashpass-tech/hashpass.tech/commit/e18f648b2082a649e6280a11c6c4f2d01f28faf6))
### Release Highlights
- improve admin pass and user management

## [1.8.307](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.306...v1.8.307) (2026-08-02)
### Released
- improve networking request details; guard notification route params

## [1.8.306](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.305...v1.8.306) (2026-08-02)
### Released
- Version 1.8.306 release

## [1.8.305](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.303...v1.8.305) (2026-08-02)
### Released
- configure event pass tiers; render pass identifiers and copy icon; open pending speaker requests; refresh wallet pass usage; silence QR rendering diagnostics; scope BSL admin tiers and slots; load selected event pass details; restore legacy pass numbers; open linked event meeting requests; consume pass limits on meeting requests; apply event pass tiers consistently; refresh meeting request notifications; verify email before speaker grants; localize pass detail comparison; restore admin bundle compilation

## [1.8.304](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.302...v1.8.304) (2026-08-02)
### Released
- configure event pass tiers; filter and prioritize active speakers; manage speaker roles from admin profiles; restore admin bundle compilation; guard profile hydration against null users; prevent web raw text nodes; align meeting notifications with auth users; wait for profile roles before fallback; make admin tab overflow actionable; scroll admin tabs horizontally; preserve active speaker ordering; align meeting requests with auth identities

## [1.8.303](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.302...v1.8.303) (2026-08-02)
### Released
- filter and prioritize active speakers; manage speaker roles from admin profiles; wait for profile roles before fallback; make admin tab overflow actionable; scroll admin tabs horizontally; preserve active speaker ordering; align meeting requests with auth identities

## [1.8.302](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.301...v1.8.302) (2026-08-02)
### Released
- recover web pass sessions

## [1.8.301](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.300...v1.8.301) (2026-08-01)


### Bug Fixes

* retry worker bootstrap over ipv4 ([388cd26](https://github.com/hashpass-tech/hashpass.tech/commit/388cd261dc025b8eb1630ae0732eb08afc842637))
* use canonical identities for meetings ([fc7ce6e](https://github.com/hashpass-tech/hashpass.tech/commit/fc7ce6e09b8edfe09f1cf4d8b4ee00c8cdee20af))
### Release Highlights
- retry worker bootstrap over ipv4; use canonical identities for meetings; isolate and harden pipeline workers

## [1.8.300](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.299...v1.8.300) (2026-08-01)


### Features

* claim speaker profiles after verified signup ([f69d3e7](https://github.com/hashpass-tech/hashpass.tech/commit/f69d3e7058dff00c5620e0543db5ad5406fd385a))
### Release Highlights
- claim speaker profiles after verified signup; route BSL web API calls to tenant

## [1.8.299](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.298...v1.8.299) (2026-08-01)
### Released
- restore Chile agenda data

## [1.8.298](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.297...v1.8.298) (2026-08-01)
### Released
- refine dashboard drawer branding

## [1.8.297](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.295...v1.8.297) (2026-08-01)
### Released
- the CI-commit-injection fix was ineffective for hashpass.tech too; parse escaped apostrophes when regenerating versions.json; propagate the CodeStar source revision to the BSL EC2 worker

## [1.8.295](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.294...v1.8.295) (2026-08-01)
### Released
- inject the real deployed commit into BSL's bundle too

## [1.8.294](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.293...v1.8.294) (2026-08-01)
### Released
- Version 1.8.294 release

## [1.8.293](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.292...v1.8.293) (2026-08-01)
### Released
- stop release:promote from skipping git-info.json regeneration; whitelist _hpv query param as CloudFront cache key on hashpass.tech

## [1.8.292](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.291...v1.8.292) (2026-08-01)
### Released
- make update-modal reload guarantee a fresh bundle

## [1.8.291](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.290...v1.8.291) (2026-07-30)
### Released
- run periodic version checks even while the user stays active

## [1.8.290](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.289...v1.8.290) (2026-07-30)
### Released
- type the onPassesLoaded callback param in PassesDisplayBoundary

## [1.8.289](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.286...v1.8.289) (2026-07-30)


### Bug Fixes

* enable pnpm before club pages build ([88d3c42](https://github.com/hashpass-tech/hashpass.tech/commit/88d3c4288a475336500e57e4dc9bec81b135cd72))
* link club legal pages ([120750a](https://github.com/hashpass-tech/hashpass.tech/commit/120750a925537b756b5b0ec736aac4ed56e5a931))
* open club legal links in new tab ([19023fe](https://github.com/hashpass-tech/hashpass.tech/commit/19023fe92f315bec85fdd7e4f73cf9482d66326f))


### Features

* add cross-platform Hashpass support SDK ([af1efa0](https://github.com/hashpass-tech/hashpass.tech/commit/af1efa00e55299c0fb0abd841d8b50578e11e271))
### Release Highlights
- guard dashboard translations; add cross-platform Hashpass support SDK; clear release typecheck errors; preserve SDK cancellation and publish paths; open club legal links in new tab; link club legal pages; enable pnpm before club pages build

## [1.8.288](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.286...v1.8.288) (2026-07-30)


### Bug Fixes

* enable pnpm before club pages build ([88d3c42](https://github.com/hashpass-tech/hashpass.tech/commit/88d3c4288a475336500e57e4dc9bec81b135cd72))
* link club legal pages ([120750a](https://github.com/hashpass-tech/hashpass.tech/commit/120750a925537b756b5b0ec736aac4ed56e5a931))
* open club legal links in new tab ([19023fe](https://github.com/hashpass-tech/hashpass.tech/commit/19023fe92f315bec85fdd7e4f73cf9482d66326f))


### Features

* add cross-platform Hashpass support SDK ([af1efa0](https://github.com/hashpass-tech/hashpass.tech/commit/af1efa00e55299c0fb0abd841d8b50578e11e271))
### Release Highlights
- guard dashboard translations; add cross-platform Hashpass support SDK; clear release typecheck errors; preserve SDK cancellation and publish paths; open club legal links in new tab; link club legal pages; enable pnpm before club pages build

## [1.8.287](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.286...v1.8.287) (2026-07-30)


### Bug Fixes

* enable pnpm before club pages build ([88d3c42](https://github.com/hashpass-tech/hashpass.tech/commit/88d3c4288a475336500e57e4dc9bec81b135cd72))
* link club legal pages ([120750a](https://github.com/hashpass-tech/hashpass.tech/commit/120750a925537b756b5b0ec736aac4ed56e5a931))
* open club legal links in new tab ([19023fe](https://github.com/hashpass-tech/hashpass.tech/commit/19023fe92f315bec85fdd7e4f73cf9482d66326f))


### Features

* add cross-platform Hashpass support SDK ([af1efa0](https://github.com/hashpass-tech/hashpass.tech/commit/af1efa00e55299c0fb0abd841d8b50578e11e271))
### Release Highlights
- guard dashboard translations; add cross-platform Hashpass support SDK; open club legal links in new tab; link club legal pages; enable pnpm before club pages build

## [1.8.286](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.285...v1.8.286) (2026-07-30)


### Bug Fixes

* **club:** localize download showcase ([d543b0d](https://github.com/hashpass-tech/hashpass.tech/commit/d543b0daa690b85c0c3c438acd7d7c1cb733334f))
* discard stale native session refreshes ([ff398a2](https://github.com/hashpass-tech/hashpass.tech/commit/ff398a23e9e60625e5afaa91921acb11dee1cab6))
* type download translation guard ([398ce20](https://github.com/hashpass-tech/hashpass.tech/commit/398ce205544d3aa728913601e939366a0c998904))
### Release Highlights
- type download translation guard; discard stale native session refreshes; localize download showcase

## [1.8.285](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.284...v1.8.285) (2026-07-30)
### Released
- refresh stale bootstrap cache after sign-in, guard in-flight Directus lookups

## [1.8.284](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.283...v1.8.284) (2026-07-30)
### Released
- wallet LUKAS balance uuid mismatch (same id-space bug, new file); stop sign-out bouncing back to dashboard, clear stale profile cache

## [1.8.283](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.282...v1.8.283) (2026-07-29)
### Released
- eliminate agenda-status insert race and stale My Schedule counts

## [1.8.282](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.281...v1.8.282) (2026-07-29)
### Released
- prevent BSL stale-cache reload loops; repair BSL pass access provisioning

## [1.8.281](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.280...v1.8.281) (2026-07-29)


### Bug Fixes

* harden event meeting and speaker flows ([37df8c6](https://github.com/hashpass-tech/hashpass.tech/commit/37df8c6509697ce96587d637416375ae49030426))


### Features

* harden meeting request demo flow ([230f84e](https://github.com/hashpass-tech/hashpass.tech/commit/230f84e08288906cae202aeb9576a568dcff1a56))
### Release Highlights
- harden meeting request demo flow; harden event meeting and speaker flows; complete meeting request lifecycle

## [1.8.280](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.279...v1.8.280) (2026-07-29)
### Released
- Version 1.8.280 release

## [1.8.279](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.278...v1.8.279) (2026-07-29)


### Features

* rebuild Your Passes as a 3D stacked wallet with search/filter ([a25c677](https://github.com/hashpass-tech/hashpass.tech/commit/a25c67728efd5c69c0cf69d33e4d9bad487c31e0))
### Release Highlights
- rebuild Your Passes as a 3D stacked wallet with search/filter

## [1.8.278](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.277...v1.8.278) (2026-07-29)


### Bug Fixes

* logout appeared to need two taps -- useAuth() consumers had disconnected session state ([e99e084](https://github.com/hashpass-tech/hashpass.tech/commit/e99e0841647fb1daa7d6e1efae988dc8d8313c0c))
### Release Highlights
- logout appeared to need two taps -- useAuth() consumers had disconnected session state

## [1.8.277](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.276...v1.8.277) (2026-07-29)


### Bug Fixes

* BSL prod pipeline was silently building with dev config ([a151420](https://github.com/hashpass-tech/hashpass.tech/commit/a151420da31853e7ea9f4ec054d00c3f385128bc))
### Release Highlights
- BSL prod pipeline was silently building with dev config

## [1.8.276](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.275...v1.8.276) (2026-07-29)


### Bug Fixes

* bound BSL/web EC2 worker builds with a process-group timeout ([c3e4107](https://github.com/hashpass-tech/hashpass.tech/commit/c3e41073a2b9a50ccfcc389cbdd7332e9eb48630))


### Features

* extend the BSL hybrid deploy to prod ([3ccc983](https://github.com/hashpass-tech/hashpass.tech/commit/3ccc9838865087be000dedb9f86390d36c289d93))
### Release Highlights
- extend the BSL hybrid deploy to prod; bound BSL/web EC2 worker builds with a process-group timeout

## [1.8.275](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.274...v1.8.275) (2026-07-28)


### Bug Fixes

* scope Metro cache to the workspace on the BSL EC2 worker ([053c09a](https://github.com/hashpass-tech/hashpass.tech/commit/053c09aa27284106119ad885ca28655ab1d158b8))
* skip cross-account CloudFront invalidation in BSL hybrid deploy ([2806e87](https://github.com/hashpass-tech/hashpass.tech/commit/2806e879e5411d5b2307836b1ad09494ca7ea74e))
* stop hashpass-web pipeline monitor from killing the BSL EC2 worker ([1815d3d](https://github.com/hashpass-tech/hashpass.tech/commit/1815d3d2ae73c66ba9445772886e9b22b76c8e4f))


### Features

* hybrid BSL dev deploy -- source CloudFront, target S3 + compute ([f57debc](https://github.com/hashpass-tech/hashpass.tech/commit/f57debce9bfcc759f5824656e4eff99dae58d472))
* **infra:** migrate BSL to a proper target-account EC2-worker pipeline ([724ce4c](https://github.com/hashpass-tech/hashpass.tech/commit/724ce4ca85427dd3f0f833f7e69f737258b5752e))
### Release Highlights
- hybrid BSL dev deploy -- source CloudFront, target S3 + compute; migrate BSL to a proper target-account EC2-worker pipeline; skip cross-account CloudFront invalidation in BSL hybrid deploy; scope Metro cache to the workspace on the BSL EC2 worker; stop hashpass-web pipeline monitor from killing the BSL EC2 worker

## [1.8.274](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.273...v1.8.274) (2026-07-28)


### Bug Fixes

* fail production builds loudly when Supabase config is missing ([aa16f36](https://github.com/hashpass-tech/hashpass.tech/commit/aa16f36fad99894f80264dbbb13462efda434f36))


### Features

* add EAS Update (OTA) for mobile, default releases to OTA-only ([e919cf2](https://github.com/hashpass-tech/hashpass.tech/commit/e919cf2dd07b9927a82e90a7879626549153a322))
### Release Highlights
- add EAS Update (OTA) for mobile, default releases to OTA-only; fail production builds loudly when Supabase config is missing

## [1.8.273](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.272...v1.8.273) (2026-07-28)


### Bug Fixes

* bridge Better Auth sign-ins to real Supabase accounts, fix tutorial-progress UUID crash, strip AD_ID permission ([c2f17f0](https://github.com/hashpass-tech/hashpass.tech/commit/c2f17f0bc9f9ad85f6e5aadde0b18c75a02aa8b8))
* satisfy isolated pre-push typecheck for dbUserId bridge changes ([cf71f4a](https://github.com/hashpass-tech/hashpass.tech/commit/cf71f4a6d6bcc07dbefa2a7fc15ab8223dfdb128))
### Release Highlights
- satisfy isolated pre-push typecheck for dbUserId bridge changes; bridge Better Auth sign-ins to real Supabase accounts, fix tutorial-progress UUID crash, strip AD_ID permission

## [1.8.272](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.271...v1.8.272) (2026-07-28)


### Bug Fixes

* resolve agenda-status/notifications/meeting-requests 500s caused by an identity id-space mismatch ([fd6b36d](https://github.com/hashpass-tech/hashpass.tech/commit/fd6b36d3ce1884c5426b204ec9c484ace811fb9f))


### Features

* wire per-tenant GA4 analytics and native Firebase Analytics for Android ([2e2f8a4](https://github.com/hashpass-tech/hashpass.tech/commit/2e2f8a4b181d392f3d6d061b547ca60f881c9637))
### Release Highlights
- wire per-tenant GA4 analytics and native Firebase Analytics for Android; resolve agenda-status/notifications/meeting-requests 500s caused by an identity id-space mismatch

## [1.8.271](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.270...v1.8.271) (2026-07-27)


### Bug Fixes

* agenda "past" badges on future tour-stop events, empty speaker directory, raw id in agenda speaker text ([046f1ce](https://github.com/hashpass-tech/hashpass.tech/commit/046f1ceb972a7f7c68c9b9a2df2ceda8d68cd7aa))
### Release Highlights
- agenda "past" badges on future tour-stop events, empty speaker directory, raw id in agenda speaker text

## [1.8.270](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.269...v1.8.270) (2026-07-27)


### Bug Fixes

* countdown flash, networking stats hard-fail, speaker image priority ([afbf0d8](https://github.com/hashpass-tech/hashpass.tech/commit/afbf0d8cbbb5f75ce25e4c53f61c88ac2a55d0aa))
* fully resolve isolated typecheck gaps in calendar.tsx ([c28cfb4](https://github.com/hashpass-tech/hashpass.tech/commit/c28cfb46aa5e0974f38d2191a4929b617b04086d))
* hide scroll arrows until needed, fix Select Event scroll on web ([9db9052](https://github.com/hashpass-tech/hashpass.tech/commit/9db905276dd617ccb1dd85f0b452dd4f79608582))
* resolve BSL tenant Supabase misrouting causing subscribe/agenda/speaker failures ([6fe09c6](https://github.com/hashpass-tech/hashpass.tech/commit/6fe09c6683157d1b78aaf03c543a148fdb4f0719))
* type explicit params in calendar.tsx flagged by pre-push typecheck ([43fd854](https://github.com/hashpass-tech/hashpass.tech/commit/43fd854b312533b0002f14cda9ec4217ad9630c7))
### Release Highlights
- resolve BSL tenant Supabase misrouting causing subscribe/agenda/speaker failures; fully resolve isolated typecheck gaps in calendar.tsx; type explicit params in calendar.tsx flagged by pre-push typecheck; countdown flash, networking stats hard-fail, speaker image priority; hide scroll arrows until needed, fix Select Event scroll on web

## [1.8.269](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.268...v1.8.269) (2026-07-27)


### Bug Fixes

* BSL explorer quick-access event switching and multi-event pass display ([b09a50d](https://github.com/hashpass-tech/hashpass.tech/commit/b09a50d516475b021d760e2bb354f2bf92691831))
* remove baked-in text from bsl2025 archive hero background ([51173cc](https://github.com/hashpass-tech/hashpass.tech/commit/51173cc75b7accd003c2ed5e0c3cea5194bd595c))
* type explicit EventInfo params in tourStopEventIds filter/map ([a201209](https://github.com/hashpass-tech/hashpass.tech/commit/a201209b05d8f24a7c974f59c9643332a16b72b0))


### Features

* real chile2026 agenda/speakers, S3 speaker photos, main explorer redesign ([199e18d](https://github.com/hashpass-tech/hashpass.tech/commit/199e18d26c08aa3e90b4498516f9a37dc51c3f94))
### Release Highlights
- real chile2026 agenda/speakers, S3 speaker photos, main explorer redesign; remove baked-in text from bsl2025 archive hero background; type explicit EventInfo params in tourStopEventIds filter/map; BSL explorer quick-access event switching and multi-event pass display

## [1.8.268](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.267...v1.8.268) (2026-07-27)


### Features

* auto-chain Android release promotion through beta (open testing) ([c0a19de](https://github.com/hashpass-tech/hashpass.tech/commit/c0a19de458a49a54520f57fec8088cd8b0225a52))
### Release Highlights
- auto-chain Android release promotion through beta (open testing)

## [1.8.267](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.266...v1.8.267) (2026-07-27)


### Features

* address Play Console large-screen, bitmap, and R8 recommendations ([e6203d6](https://github.com/hashpass-tech/hashpass.tech/commit/e6203d62c2d42631b7e33c3da522970ba6e0b5fe))
* extend Play Store promotion pipeline to open testing and production ([3c51dc8](https://github.com/hashpass-tech/hashpass.tech/commit/3c51dc8fbf69c3054b35eadf1cd664caa4c83d9a))
### Release Highlights
- address Play Console large-screen, bitmap, and R8 recommendations; extend Play Store promotion pipeline to open testing and production

## [1.8.266](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.265...v1.8.266) (2026-07-26)


### Bug Fixes

* force a single @react-navigation/drawer resolution across the workspace ([5324416](https://github.com/hashpass-tech/hashpass.tech/commit/532441647b4eff1f0daf0669b82e0b98d62f6b61))
* force full node_modules reconciliation when deps change on the release runner ([fe50e21](https://github.com/hashpass-tech/hashpass.tech/commit/fe50e214fe20df084e6000490f29f3a285236b1d))


### Performance Improvements

* skip server/API-route bundling on native expo export:embed ([9d5e4ac](https://github.com/hashpass-tech/hashpass.tech/commit/9d5e4ac1dc7cf8e0093cdc1ca7a711af6600775e))
### Release Highlights
- force full node_modules reconciliation when deps change on the release runner; force a single @react-navigation/drawer resolution across the workspace

## [1.8.265](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.264...v1.8.265) (2026-07-26)


### Bug Fixes

* bypass broken drawer open/close dispatch on CI-built Android artifacts ([bfb89bd](https://github.com/hashpass-tech/hashpass.tech/commit/bfb89bdb20df29a98574418594820c8651119d74))
### Release Highlights
- bypass broken drawer open/close dispatch on CI-built Android artifacts

## [1.8.264](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.263...v1.8.264) (2026-07-26)
### Released
- auto-clear stale Metro cache on the mobile release runner

## [1.8.263](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.262...v1.8.263) (2026-07-26)
### Released
- add swipe-to-close on the native dashboard drawer

## [1.8.262](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.261...v1.8.262) (2026-07-25)
### Released
- clear OAuth refresh timer after test; open dashboard drawer in release builds

## [1.8.261](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.260...v1.8.261) (2026-07-25)
### Released
- target native drawer navigation; authenticate admin access from Directus cookies

## [1.8.260](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.259...v1.8.260) (2026-07-24)
### Released
- resolve provider-aware admin access

## [1.8.259](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.258...v1.8.259) (2026-07-24)


### Bug Fixes

* reconcile dev's user_roles schema to the V001/V003 baseline prod has ([d8153c7](https://github.com/hashpass-tech/hashpass.tech/commit/d8153c7ee3155d982ed5fd87f3175d7280e4d211))


### Features

* add /api/admin/roles for granting/revoking event_admin + moderator ([8c96391](https://github.com/hashpass-tech/hashpass.tech/commit/8c9639111810d56f45e5010397bd314aac802b8a))
* add Staff & Roles tab to the Admin Panel ([39c7315](https://github.com/hashpass-tech/hashpass.tech/commit/39c73154f7c256dba7aa0e19fd9fa6eb2e4a5094))
### Release Highlights
- add Staff & Roles tab to the Admin Panel; add /api/admin/roles for granting/revoking event_admin + moderator; restore native drawer hamburger action; reconcile dev's user_roles schema to the V001/V003 baseline prod has

## [1.8.258](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.257...v1.8.258) (2026-07-24)
### Released
- stabilize native drawer and Google logout

## [1.8.257](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.256...v1.8.257) (2026-07-24)


### Bug Fixes

* drop hand-release version bump, recompute pass limits on upgrade ([367f561](https://github.com/hashpass-tech/hashpass.tech/commit/367f561a428d59c07a25e87053ec6999b14fd698))
### Release Highlights
- drop hand-release version bump, recompute pass limits on upgrade

## [1.8.256](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.255...v1.8.256) (2026-07-24)


### Bug Fixes

* recover empty generated release changelog entries ([1a85a40](https://github.com/hashpass-tech/hashpass.tech/commit/1a85a40e773e0d4252fc52347be2d096844a11c5))
### Release Highlights
- provision upcoming BSL general passes; restrict BSL pass minting to authorized users; recover empty generated release changelog entries; allow newsletter subscriptions without row readback

## [1.8.255](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.254...v1.8.255) (2026-07-24)


### Bug Fixes

* route Cap CAPTCHA to configured API ([09ad79f](https://github.com/hashpass-tech/hashpass.tech/commit/09ad79f549e1456da7fdf31ae12267c62b99f8cb))





## [1.8.254](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.251...v1.8.254) (2026-07-22)


### Bug Fixes

* enable RLS on 33 public tables left exposed on the dev database ([76ab37b](https://github.com/hashpass-tech/hashpass.tech/commit/76ab37bed75c7e36da285a5bb8d8e508f95d58fb))
* restore meeting_slots reads after V008, stop default migrate from touching unverified legacy migrations ([669a700](https://github.com/hashpass-tech/hashpass.tech/commit/669a700d60716bfe55b64cfd40db7d970e53c8c3))





## [1.8.253](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.251...v1.8.253) (2026-07-22)


### Bug Fixes

* enable RLS on 33 public tables left exposed on the dev database ([76ab37b](https://github.com/hashpass-tech/hashpass.tech/commit/76ab37bed75c7e36da285a5bb8d8e508f95d58fb))
* restore meeting_slots reads after V008, stop default migrate from touching unverified legacy migrations ([669a700](https://github.com/hashpass-tech/hashpass.tech/commit/669a700d60716bfe55b64cfd40db7d970e53c8c3))





## [1.8.252](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.251...v1.8.252) (2026-07-21)


### Bug Fixes

* enable RLS on 33 public tables left exposed on the dev database ([76ab37b](https://github.com/hashpass-tech/hashpass.tech/commit/76ab37bed75c7e36da285a5bb8d8e508f95d58fb))





## [1.8.251](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.248...v1.8.251) (2026-07-21)


### Bug Fixes

* default the web PWA install prompt to bottom-right, not top-left on desktop ([ed677c2](https://github.com/hashpass-tech/hashpass.tech/commit/ed677c2fc31618c4c785aed3aa45afeb0540ffbe))
* stop web magic-link callbacks from triggering a Directus CORS probe ([3eb756c](https://github.com/hashpass-tech/hashpass.tech/commit/3eb756c081752890d5d492aa5af4898276203c45))





## [1.8.250](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.248...v1.8.250) (2026-07-21)


### Bug Fixes

* default the web PWA install prompt to bottom-right, not top-left on desktop ([ed677c2](https://github.com/hashpass-tech/hashpass.tech/commit/ed677c2fc31618c4c785aed3aa45afeb0540ffbe))
* stop web magic-link callbacks from triggering a Directus CORS probe ([3eb756c](https://github.com/hashpass-tech/hashpass.tech/commit/3eb756c081752890d5d492aa5af4898276203c45))





## [1.8.249](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.248...v1.8.249) (2026-07-21)


### Bug Fixes

* default the web PWA install prompt to bottom-right, not top-left on desktop ([ed677c2](https://github.com/hashpass-tech/hashpass.tech/commit/ed677c2fc31618c4c785aed3aa45afeb0540ffbe))





## [1.8.248](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.247...v1.8.248) (2026-07-21)


### Bug Fixes

* speed up native drawer, auto-collapse on tab change, harden logout session clear ([d721403](https://github.com/hashpass-tech/hashpass.tech/commit/d721403c9f178d44e40be32d70cca6828cdeb7db))





## [1.8.247](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.246...v1.8.247) (2026-07-21)


### Bug Fixes

* clear Supabase session on signout, stabilize drawer width, revert logout target to auth screen ([857e521](https://github.com/hashpass-tech/hashpass.tech/commit/857e521da74f1a539be111dccd6b8ca651f5acac))





## [1.8.246](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.245...v1.8.246) (2026-07-20)


### Bug Fixes

* clear native session on logout, redirect to landing, drop native sidebar animations ([0270c19](https://github.com/hashpass-tech/hashpass.tech/commit/0270c194f13de93beaab279759fa6913ba829f6c))





## [1.8.245](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.244...v1.8.245) (2026-07-20)


### Bug Fixes

* make logout optimistic and defer sidebar gradient animations ([733c2af](https://github.com/hashpass-tech/hashpass.tech/commit/733c2af93505551f07175eee41d275d7df0b4310))





## [1.8.244](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.242...v1.8.244) (2026-07-19)


### Bug Fixes

* bound signOut()'s provider calls so a hung network call can't stall logout forever ([4155f9d](https://github.com/hashpass-tech/hashpass.tech/commit/4155f9d7fb83065608ec01f87b3c5f4aa64914d4))
* restore the dashboard drawer's tap-outside-to-close affordance, add swipe-close, cut idle CPU ([e47e2b0](https://github.com/hashpass-tech/hashpass.tech/commit/e47e2b0b9cc7e3dc4b441a93b262aa2eedc7bb2e))





## [1.8.243](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.242...v1.8.243) (2026-07-19)


### Bug Fixes

* bound signOut()'s provider calls so a hung network call can't stall logout forever ([4155f9d](https://github.com/hashpass-tech/hashpass.tech/commit/4155f9d7fb83065608ec01f87b3c5f4aa64914d4))





## [1.8.242](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.241...v1.8.242) (2026-07-19)


### Bug Fixes

* parse version arrays with commas ([b040b22](https://github.com/hashpass-tech/hashpass.tech/commit/b040b2201c16400afa67bd41699d85d6fbdc6b62))





## [1.8.241](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.240...v1.8.241) (2026-07-19)


### Bug Fixes

* **auth:** one digit per OTP cell, add clipboard Paste, haptics on main buttons ([81e8006](https://github.com/hashpass-tech/hashpass.tech/commit/81e8006364a9c01c1fed71d99c07a75afd4cc818))





## [1.8.240](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.239...v1.8.240) (2026-07-19)


### Bug Fixes

* close post-v1.8.239 dashboard sidebar regressions and admin role check ([93c04c1](https://github.com/hashpass-tech/hashpass.tech/commit/93c04c19686af0e6205fe0137f55bb625990fac7))





## [1.8.239](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.238...v1.8.239) (2026-07-19)


### Bug Fixes

* stabilize Play Android native login ([38c28bc](https://github.com/hashpass-tech/hashpass.tech/commit/38c28bcc1dc7a1c3f5e4dd4f5a6ee602512be564))





## [1.8.238](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.237...v1.8.238) (2026-07-18)


### Bug Fixes

* crash guard was dead code since v1.8.233 — RN core overwrote it every launch ([f7455a5](https://github.com/hashpass-tech/hashpass.tech/commit/f7455a501f4b5213e4066ffc4e76e89ae5c5ef09))





## [1.8.237](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.236...v1.8.237) (2026-07-18)


### Bug Fixes

* stabilize native auth session restore ([fa351e6](https://github.com/hashpass-tech/hashpass.tech/commit/fa351e69414bd91e4de66c12af67d4c8f40dedf3))





## [1.8.236](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.235...v1.8.236) (2026-07-18)


### Bug Fixes

* guard against null pass_type/status on dashboard pass card ([f923c6e](https://github.com/hashpass-tech/hashpass.tech/commit/f923c6e8b1e86b7a34db05bc9b7c8764cf4fae5b))





## [1.8.235](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.234...v1.8.235) (2026-07-17)


### Bug Fixes

* native auth flow crash and post-login dashboard routing ([db5de84](https://github.com/hashpass-tech/hashpass.tech/commit/db5de8489d9e98d2bf6fdc879346ead644304133))





## [1.8.234](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.233...v1.8.234) (2026-07-17)


### Bug Fixes

* harden native auth sign out ([5fdd77c](https://github.com/hashpass-tech/hashpass.tech/commit/5fdd77c966525e94ae37977f28d9750cab450b57))





## [1.8.233](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.232...v1.8.233) (2026-07-17)


### Bug Fixes

* stabilize native auth dashboard routing ([9f46191](https://github.com/hashpass-tech/hashpass.tech/commit/9f46191b45f1e36035cdaf705de9f2018cc85496))





## [1.8.232](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.231...v1.8.232) (2026-07-16)


### Bug Fixes

* stabilize native login event registry ([6fc5796](https://github.com/hashpass-tech/hashpass.tech/commit/6fc5796b7dc4a5c604f362b5812c46b1d651d858))





## [1.8.231](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.230...v1.8.231) (2026-07-16)


### Bug Fixes

* stabilize Android auth handoff ([7b88e11](https://github.com/hashpass-tech/hashpass.tech/commit/7b88e1178823e83e079a02b7db2047ccb1965dbc))





## [1.8.230](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.229...v1.8.230) (2026-07-16)


### Bug Fixes

* stabilize Android dashboard header ([d493815](https://github.com/hashpass-tech/hashpass.tech/commit/d493815b548739cd4d1abefc6d88bce63873a052))





## [1.8.229](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.228...v1.8.229) (2026-07-16)


### Bug Fixes

* stabilize native auth and Android layout events ([bb4ec60](https://github.com/hashpass-tech/hashpass.tech/commit/bb4ec602855a9d730857d089ad8916a78b3631c5))





## [1.8.228](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.227...v1.8.228) (2026-07-16)


### Bug Fixes

* **mobile:** stabilize auth startup on Android ([39a3f59](https://github.com/hashpass-tech/hashpass.tech/commit/39a3f593d052849c8cf1e42c1c81a77e213d2558))





## [1.8.227](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.226...v1.8.227) (2026-07-15)


### Bug Fixes

* **mobile:** guard Android layout events ([6d01463](https://github.com/hashpass-tech/hashpass.tech/commit/6d0146381708aee2f7df01fd7b7ce1b6e6c46200))





## [1.8.226](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.225...v1.8.226) (2026-07-15)


### Bug Fixes

* **mobile:** stabilize Android dashboard entry ([e413d82](https://github.com/hashpass-tech/hashpass.tech/commit/e413d82a6cb21d0a008804f82677e66a8039d6b0))





## [1.8.225](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.224...v1.8.225) (2026-07-15)


### Bug Fixes

* document local Android OTP release validation ([4585075](https://github.com/hashpass-tech/hashpass.tech/commit/45850758bbc365c075fcd204916cff0fc48983e9))
* **mobile:** close landing logout session ([349a813](https://github.com/hashpass-tech/hashpass.tech/commit/349a8130e991d00bb83707184d3a9f1262abd772))
* **mobile:** route dashboard brand to landing ([0ca0b0a](https://github.com/hashpass-tech/hashpass.tech/commit/0ca0b0a96ef24e0e6d820dd44e50712c8f1d3054))


### Reverts

* Revert "chore: release v1.8.225" ([acbcf36](https://github.com/hashpass-tech/hashpass.tech/commit/acbcf3639cabbdb8f1874636de4357865855db05))
* Revert "chore: release v1.8.225" ([230cf52](https://github.com/hashpass-tech/hashpass.tech/commit/230cf525c7e5632666f87fa0f7ac5d0ab68d377a))





## [1.8.224](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.223...v1.8.224) (2026-07-15)


### Bug Fixes

* **mobile:** re-enable New Architecture to end total launch outage from v1.8.222/223 ([47a040a](https://github.com/hashpass-tech/hashpass.tech/commit/47a040a9a3238315afda16785f28fe4edefdb35a))





## [1.8.223](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.222...v1.8.223) (2026-07-15)


### Bug Fixes

* **mobile:** stop URL/URLSearchParams global lock from breaking app boot on old bridge ([2ac3b91](https://github.com/hashpass-tech/hashpass.tech/commit/2ac3b91613c965bdf46a50880b0b20b2483fde2b))





## [1.8.222](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.221...v1.8.222) (2026-07-15)


### Bug Fixes

* **mobile:** disable New Architecture to stop Fabric event-type crash on Android ([3f8e945](https://github.com/hashpass-tech/hashpass.tech/commit/3f8e9452a46b505a57743abc68d039193a2bf49b))





## [1.8.221](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.220...v1.8.221) (2026-07-14)


### Bug Fixes

* **mobile:** dashboard gesture crash after login, add sign-out on landing ([446bc29](https://github.com/hashpass-tech/hashpass.tech/commit/446bc29214f39fe12b00cb5e828134b947a41b71))





## [1.8.220](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.219...v1.8.220) (2026-07-14)


### Bug Fixes

* **mobile:** dashboard/drawer header logo invisible, window.addEventListener crash ([2730334](https://github.com/hashpass-tech/hashpass.tech/commit/27303340e2356ea2b54c96acdcbab16923695363))





## [1.8.219](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.218...v1.8.219) (2026-07-14)


### Bug Fixes

* **mobile:** pin react-native and react-native-svg to Expo SDK's exact expected versions ([b9a16c2](https://github.com/hashpass-tech/hashpass.tech/commit/b9a16c203a1ba035301741abd25e244eea109d3d))
* **mobile:** resolve the actual sidebar-not-opening bug, not just the crash ([df02df8](https://github.com/hashpass-tech/hashpass.tech/commit/df02df85300e56cf7db5786fcd7920674526ab0d))





## [1.8.218](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.217...v1.8.218) (2026-07-13)


### Features

* **release:** merge-triggered tag/sync workflow, version bump moves into promotion PR ([37a3a2c](https://github.com/hashpass-tech/hashpass.tech/commit/37a3a2c14600fa509ee733918a496c9aa740356e))





## [1.8.217](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.216...v1.8.217) (2026-07-13)


### Bug Fixes

* **mobile:** memoize Drawer's drawerContent to stop remounting on every render ([d92fb89](https://github.com/hashpass-tech/hashpass.tech/commit/d92fb89ce48a016cffd587f953e4ee529bca8f11))





## [1.8.216](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.215...v1.8.216) (2026-07-13)


### Bug Fixes

* **mobile:** scope drawer nav ref to DashboardLayout instance to prevent stale-navigator crash ([2183523](https://github.com/hashpass-tech/hashpass.tech/commit/218352334fe25bfb832ddd5c9b3a301608d65ac1))





## [1.8.215](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.214...v1.8.215) (2026-07-13)


### Bug Fixes

* **mobile:** resolve drawer nav ref live, prefer supabase session over stale directus cache ([68aca72](https://github.com/hashpass-tech/hashpass.tech/commit/68aca723aa59d1736e20694994b3da19bd30abe6))





## [1.8.214](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.213...v1.8.214) (2026-07-13)


### Bug Fixes

* **mobile:** scope the header-attachment workaround to Android only, restore web/iOS ([3d0f2d0](https://github.com/hashpass-tech/hashpass.tech/commit/3d0f2d09c635301d4fb61b83b185a54f2c7287ff))





## [1.8.213](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.212...v1.8.213) (2026-07-13)


### Bug Fixes

* **mobile:** stop routing the dashboard header through react-native-screens' native header slot ([025a7cd](https://github.com/hashpass-tech/hashpass.tech/commit/025a7cde4945db01c754cee4f4adb154af9e7b7a))





## [1.8.212](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.211...v1.8.212) (2026-07-13)


### Bug Fixes

* **mobile:** redirect before mounting the auth screen when already logged in ([d069a8b](https://github.com/hashpass-tech/hashpass.tech/commit/d069a8bafd919ccbbc99d877fa4b8ced8cc9bb2e))
* **mobile:** set hasNavigatedRef synchronously in the early-auth-redirect branch ([394e707](https://github.com/hashpass-tech/hashpass.tech/commit/394e7078471f807c7e141e4684cb499c41c94a6f))





## [1.8.211](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.210...v1.8.211) (2026-07-13)


### Bug Fixes

* **mobile:** prevent double router.replace() race on every login method ([f793b84](https://github.com/hashpass-tech/hashpass.tech/commit/f793b84efaf320b55988570a94142b19e881c6ea))





## [1.8.210](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.209...v1.8.210) (2026-07-13)


### Bug Fixes

* **ci:** create ~/.gradle before writing the pnpm-lock-hash cache file ([fb6f8f9](https://github.com/hashpass-tech/hashpass.tech/commit/fb6f8f9f5a6344a94829d70f214bc456c4579379))
* **mobile:** defer post-native-auth toast/navigation until interactions settle ([391a21b](https://github.com/hashpass-tech/hashpass.tech/commit/391a21b64f2622ddee260f734e09055d156dd331))
* **release:** sync app.json/version.ts/versions.json to 1.8.209 ([06f3f73](https://github.com/hashpass-tech/hashpass.tech/commit/06f3f736f293e2e1a9074db078784365d18cf814)), closes [#48](https://github.com/hashpass-tech/hashpass.tech/issues/48)





## [1.8.209](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.208...v1.8.209) (2026-07-12)


### Chores

* **release:** re-cut version to force a new Play Console review after v1.8.208's submission got stuck; no functional changes ([914fa29](https://github.com/hashpass-tech/hashpass.tech/commit/914fa29f0))


## [1.8.208](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.207...v1.8.208) (2026-07-12)


### Bug Fixes

* **mobile:** eliminate react-native-copilot crash on Android login ([bef97c1](https://github.com/hashpass-tech/hashpass.tech/commit/bef97c1acadaa1b49719d126a6d78d79d2c1b196))
* **tools:** stub both value and type for plain named imports in typecheck-changed ([22cca9b](https://github.com/hashpass-tech/hashpass.tech/commit/22cca9b0453718e9d22e5851cb2ebcfe61a36ec8))





## [1.8.207](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.206...v1.8.207) (2026-07-12)


### Bug Fixes

* **web:** stop infinite reload loop from the version checker ([b4937d1](https://github.com/hashpass-tech/hashpass.tech/commit/b4937d1bd18a2409a9ae6a0dbb172412355ccb19))


### Features

* **ci:** auto-trigger mobile Android release on every main release tag ([01a2df3](https://github.com/hashpass-tech/hashpass.tech/commit/01a2df3fca3c5327b9b4f67b0b0380014bd3cce9))





## [1.8.206](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.205...v1.8.206) (2026-07-12)


### Bug Fixes

* **ci:** sanitize file paths in web-smoke-test.mjs's local server ([be18260](https://github.com/hashpass-tech/hashpass.tech/commit/be182603e5a834e4b8c8b84af4a9ee68fa26a4e0))
* **ci:** sanitize request path before path.join, not after ([97579f4](https://github.com/hashpass-tech/hashpass.tech/commit/97579f4ce1f9848acded9ce62ce254d2a94c1afb))
* **ci:** use path.normalize + leading-.. strip, CodeQL's recognized sanitizer ([abb2025](https://github.com/hashpass-tech/hashpass.tech/commit/abb20259f01a678412fbffd3568c6f629a4002dc))
* **mobile:** bump react-native-svg 15.11.2 -> 15.12.1, fixes web startup crash ([71e2419](https://github.com/hashpass-tech/hashpass.tech/commit/71e24194af440b0551f4fee3a0c61f8596c3b07a))
* **release:** match escaped quotes when replacing CURRENT_VERSION.notes ([f5df0ce](https://github.com/hashpass-tech/hashpass.tech/commit/f5df0ce362f6aa482cd4de5eab24d0deab617a9c))


### Features

* **ci:** add web smoke test to catch runtime-only production regressions ([452226b](https://github.com/hashpass-tech/hashpass.tech/commit/452226b04bca39abd5eece356a43516f176b4952))





## [1.8.205](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.204...v1.8.205) (2026-07-12)


### Bug Fixes

* **mobile:** move notifications off direct client-side Supabase calls ([af23ad4](https://github.com/hashpass-tech/hashpass.tech/commit/af23ad4183c48a7eddf39a26b9ec8c3f4dc7f8d6))
* **mobile:** pin react-native-svg to Expo SDK 53's certified 15.11.2 ([3988d73](https://github.com/hashpass-tech/hashpass.tech/commit/3988d731a2533a8e328e3839a3598104dde91e30))


### Features

* **infra:** add Sentry error reporting to the API Lambda ([bcc9650](https://github.com/hashpass-tech/hashpass.tech/commit/bcc9650fe631f45a83f792796a3d53fdcb356304))
* **infra:** wire Sentry DSN into the web build pipeline ([dc4a66b](https://github.com/hashpass-tech/hashpass.tech/commit/dc4a66b75c535eaf5ac7fbdb6427f69bb6abb4e8))





## [1.8.204](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.203...v1.8.204) (2026-07-12)


### Bug Fixes

* **mobile:** annotate fetchIPLocation callback param explicitly ([fa2f312](https://github.com/hashpass-tech/hashpass.tech/commit/fa2f3128a6d039dcf0818bacb65d1adfaabc7cea))
* **mobile:** clarify cookie banner's decline option as reject non-essential ([827cb2f](https://github.com/hashpass-tech/hashpass.tech/commit/827cb2f1dc170a3aa0174c337cf77a35e3602da3))
* **release:** derive release notes correctly when package.json is pre-bumped ([17e641a](https://github.com/hashpass-tech/hashpass.tech/commit/17e641a3b5ab2672d017e165045cd3fcd7e3a758))
* **release:** escape CURRENT_VERSION.notes interpolation ([3766113](https://github.com/hashpass-tech/hashpass.tech/commit/37661133b9aa0dc31626c2b71bc8b3185121c799))
* **web:** stop runaway agenda-fetch 404 loop on the home page ([a850785](https://github.com/hashpass-tech/hashpass.tech/commit/a8507859bf02a97edb0004c84024ca5d7768fd98))





## [1.8.203](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.202...v1.8.203) (2026-07-12)


### Bug Fixes

* **mobile:** patch react-native-copilot's unconditional onLayout crash on Fabric ([31e9e53](https://github.com/hashpass-tech/hashpass.tech/commit/31e9e5394fd0baff7e1a2d1ea587db277d94b01b))
* **release:** escape backslashes before quotes in version.ts codegen ([148238c](https://github.com/hashpass-tech/hashpass.tech/commit/148238c9112afa39869e1efba7f12a13a9d19531))
* **tooling:** derive release notes from git log instead of copy-pasting stale content ([6ed10e2](https://github.com/hashpass-tech/hashpass.tech/commit/6ed10e2ddef5a9227c2c43a37822d389fa3a013d)), closes [#40](https://github.com/hashpass-tech/hashpass.tech/issues/40)





## [1.8.202](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.201...v1.8.202) (2026-07-12)


### Bug Fixes

* **mobile:** remove Sentry Expo config plugin that broke the Android release build ([3b47422](https://github.com/hashpass-tech/hashpass.tech/commit/3b474228901ffafaebf586bf744a393b00597ddb))





## [1.8.201](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.200...v1.8.201) (2026-07-12)


### Bug Fixes

* **mobile:** disable tutorial auto-start crashing on Fabric/newArch after login ([7a1c623](https://github.com/hashpass-tech/hashpass.tech/commit/7a1c623569daebe07ed45d90bbe345bb3b101c5f)), closes [#39](https://github.com/hashpass-tech/hashpass.tech/issues/39)
* **mobile:** fix TS definite-assignment error in AppErrorBoundary test ([2f7f8b8](https://github.com/hashpass-tech/hashpass.tech/commit/2f7f8b88963f815d2b54b5725ffef965f527e0c1))


### Features

* **mobile): add Sentry crash reporting; fix(mobile:** type-check native Google status codes on non-native resolution ([ba77990](https://github.com/hashpass-tech/hashpass.tech/commit/ba77990aafe926a9b71343aa74e6633ea6f3cba4))





## [1.8.200](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.199...v1.8.200) (2026-07-11)


### Bug Fixes

* **mobile:** flag disabled Supabase auth providers loudly instead of silently ([79fb9ae](https://github.com/hashpass-tech/hashpass.tech/commit/79fb9aef55b2652fc4782600632fa0222b129df7))
* **mobile:** lock URLSearchParams/URL globals against mid-session re-binding ([5cec4e3](https://github.com/hashpass-tech/hashpass.tech/commit/5cec4e3a781e0804dcb52c698288470fd184f75b))





## [1.8.199](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.198...v1.8.199) (2026-07-11)


### Bug Fixes

* **mobile:** harden RN URLSearchParams stub via live instance, not require ([7226c39](https://github.com/hashpass-tech/hashpass.tech/commit/7226c395bd5b6f6e1c94018d59497d1e30c45c9b))





## [1.8.198](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.197...v1.8.198) (2026-07-11)


### Bug Fixes

* **mobile:** patch RN's raw URLSearchParams stub directly, not just the current global ([3d7f6cc](https://github.com/hashpass-tech/hashpass.tech/commit/3d7f6ccf90e1b5c1b6d503e2cf8fac8667f39dd8))





## [1.8.197](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.196...v1.8.197) (2026-07-11)


### Bug Fixes

* **mobile:** harden native Google SDK auth flow ([b6c37c7](https://github.com/hashpass-tech/hashpass.tech/commit/b6c37c7e927cc8de12cba4ab65bef076df5bff7d))





## [1.8.196](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.195...v1.8.196) (2026-07-11)


### Bug Fixes

* **mobile:** keep native google sdk disabled in releases ([85b9b95](https://github.com/hashpass-tech/hashpass.tech/commit/85b9b95a5f3d1dbc61f10d176eff371131bcff53))





## [1.8.195](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.194...v1.8.195) (2026-07-10)


### Bug Fixes

* **mobile:** tolerate native google callback listener failures ([407d43d](https://github.com/hashpass-tech/hashpass.tech/commit/407d43d473df3182e337fd550295e97643aca14e))





## [1.8.194](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.193...v1.8.194) (2026-07-10)


### Bug Fixes

* **mobile:** harden native google auth callback ([deaf186](https://github.com/hashpass-tech/hashpass.tech/commit/deaf186c7a49a2af3bd6c18afee828400dd332a0))





## [1.8.193](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.192...v1.8.193) (2026-07-10)


### Bug Fixes

* **mobile:** default google auth to crash-safe flow ([42c3466](https://github.com/hashpass-tech/hashpass.tech/commit/42c34666c9c96ee9cfbfe542d4df8a06957842a2))





## [1.8.192](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.191...v1.8.192) (2026-07-10)


### Bug Fixes

* **mobile:** complete native google browser fallback auth ([#30](https://github.com/hashpass-tech/hashpass.tech/issues/30)) ([50acdca](https://github.com/hashpass-tech/hashpass.tech/commit/50acdca9a361f445c5dc98466cf5b923a32c382d))





## [1.8.191](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.190...v1.8.191) (2026-07-10)


### Bug Fixes

* **auth:** harden native Google sign-in ([b16ccb5](https://github.com/hashpass-tech/hashpass.tech/commit/b16ccb5eeb96c66596ba5d45a43ad04318af50ee))





## [1.8.190](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.189...v1.8.190) (2026-07-10)


### Bug Fixes

* **auth:** stabilize native Google sign-in ([be244be](https://github.com/hashpass-tech/hashpass.tech/commit/be244bed6149ed2ab1fbc529caee422b6a7921e1))





## [1.8.189](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.188...v1.8.189) (2026-07-09)


### Bug Fixes

* **infra:** harden lambda deploy environment sync ([8ed4beb](https://github.com/hashpass-tech/hashpass.tech/commit/8ed4beb4023ef6dcd6acf002475bf29f4393f5b1))
* **infra:** redact lambda environment errors ([c42f25a](https://github.com/hashpass-tech/hashpass.tech/commit/c42f25a5d36360bd663ebbb74aa77fe2e685fe87))
* **web:** stabilize mobile footer layout ([2534d45](https://github.com/hashpass-tech/hashpass.tech/commit/2534d45d12d7e901ca664d183a5913995a6df393))





## [1.8.188](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.187...v1.8.188) (2026-07-09)


### Bug Fixes

* repair native and hosted auth release ([24fad57](https://github.com/hashpass-tech/hashpass.tech/commit/24fad57842e771dba9b2d0995d2197898e9e4f9f))





## [1.8.187](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.186...v1.8.187) (2026-07-09)


### Bug Fixes

* enforce api lambda release deploy ([7f9f38a](https://github.com/hashpass-tech/hashpass.tech/commit/7f9f38a7c6139250502cf62e603976df2b3a8322))
* harden api lambda release deploy ([c67aaf1](https://github.com/hashpass-tech/hashpass.tech/commit/c67aaf190fa644508ede7c5c382bf6156e503402))
* harden native google auth return ([e296ef3](https://github.com/hashpass-tech/hashpass.tech/commit/e296ef37606a08d77be8e2c39c7aeb8faad0df7a))
* use target role for api lambda deploy ([c7b3833](https://github.com/hashpass-tech/hashpass.tech/commit/c7b3833ae80f23eaf8f36b6c5093e6d8590d41f9))





## [1.8.186](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.185...v1.8.186) (2026-07-09)


### Bug Fixes

* stabilize native google auth and landing load ([3fbd81f](https://github.com/hashpass-tech/hashpass.tech/commit/3fbd81ffcaf828d3db7545d637d3a5f124274257))





## [1.8.185](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.184...v1.8.185) (2026-07-09)


### Bug Fixes

* update native Google auth session state ([3ae11db](https://github.com/hashpass-tech/hashpass.tech/commit/3ae11db5400eceaf5f930c1fd80f5183b104b30e))





## [1.8.184](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.183...v1.8.184) (2026-07-09)


### Bug Fixes

* remove desktop auth shader veil ([be91dc4](https://github.com/hashpass-tech/hashpass.tech/commit/be91dc498855e8421e11247182e6dc7ec0af10bc))
* restore auth surfaces and dev oauth ([06bdf6f](https://github.com/hashpass-tech/hashpass.tech/commit/06bdf6fef954a6d71bfe56ff0f7d05540839e545))
* restore desktop auth card backdrop ([cc8a2b6](https://github.com/hashpass-tech/hashpass.tech/commit/cc8a2b64c3185bb8a908b03909125d83905f9951))
* style static hero tagline separators ([f19ee54](https://github.com/hashpass-tech/hashpass.tech/commit/f19ee549399ac6030fe38e9f3ca0ff49af986774))
* validate supabase pooler host exactly ([df46a5c](https://github.com/hashpass-tech/hashpass.tech/commit/df46a5c8931520017b7339fa61f961a56da6cb0a))





## [1.8.183](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.182...v1.8.183) (2026-07-09)


### Bug Fixes

* preserve auth cookies in lambda callbacks ([8adb60b](https://github.com/hashpass-tech/hashpass.tech/commit/8adb60b85b43ef7732c7d6284c1375a6728061ca))





## [1.8.182](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.181...v1.8.182) (2026-07-09)


### Bug Fixes

* **auth:** stabilize google auth CI checks ([a2e2b25](https://github.com/hashpass-tech/hashpass.tech/commit/a2e2b25e4804af3227e141a4b306336f4bc5bf7c))





## [1.8.181](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.180...v1.8.181) (2026-07-09)


### Bug Fixes

* **auth:** redirect better auth oauth errors to frontend ([02b4aca](https://github.com/hashpass-tech/hashpass.tech/commit/02b4aca6da00de31d2280fd7f1637a668cded623))





## [1.8.180](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.179...v1.8.180) (2026-07-09)


### Bug Fixes

* **mobile:** stabilize native landing and google sign-in ([89899a5](https://github.com/hashpass-tech/hashpass.tech/commit/89899a565401b38c7cedb62aa77c83036ceafffb))





## [1.8.179](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.178...v1.8.179) (2026-07-08)


### Bug Fixes

* **auth:** route web Google through Better Auth only ([4c98aea](https://github.com/hashpass-tech/hashpass.tech/commit/4c98aea80bb0c1ad2676d17c2964b0b353e1607a))
* **infra:** add missing pg dependency to the Lambda deployment package ([f17a591](https://github.com/hashpass-tech/hashpass.tech/commit/f17a5910ba358ac86df9878141b723fb3e5ab644))





## [1.8.178](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.177...v1.8.178) (2026-07-08)


### Bug Fixes

* **auth:** make Better Auth the primary Google sign-in path on web and native ([075fc15](https://github.com/hashpass-tech/hashpass.tech/commit/075fc1527122f56ca3726bcde58cfafde552f645))
* **dev:** reduce metro local watch graph ([046cba2](https://github.com/hashpass-tech/hashpass.tech/commit/046cba2d416fedc24dc1c7d6eae92d80de5f0da2))





## [1.8.177](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.176...v1.8.177) (2026-07-08)


### Bug Fixes

* **auth:** clear stale provider session before google oauth ([bda078b](https://github.com/hashpass-tech/hashpass.tech/commit/bda078bd3bfdb729046d81ae0760459037190109))
* **auth:** reuse supabase client singleton ([5f905f1](https://github.com/hashpass-tech/hashpass.tech/commit/5f905f14055242b39f6f89aab3055d0310e1a2a3))
* **auth:** route google sign-in through supabase ([e503fe2](https://github.com/hashpass-tech/hashpass.tech/commit/e503fe27b48d98aa8fe35515db170740074fe09e))





## [1.8.176](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.175...v1.8.176) (2026-07-08)


### Bug Fixes

* **auth:** restore Supabase provider guard on native Google sign-in ([090e90f](https://github.com/hashpass-tech/hashpass.tech/commit/090e90faa98af98c64e32ef902d615bf98551da3))


### Features

* **infra:** inject GA_MEASUREMENT_ID into web CodePipeline build environment ([f871bb9](https://github.com/hashpass-tech/hashpass.tech/commit/f871bb914c509f78f4ec2a784d544cbbc49df932))





## [1.8.175](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.174...v1.8.175) (2026-07-08)


### Bug Fixes

* improve native settings and Google auth ([caf10e8](https://github.com/hashpass-tech/hashpass.tech/commit/caf10e8e6314a4f695f7613730e4dc12ab0bf454))





## [1.8.174](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.173...v1.8.174) (2026-07-08)


### Bug Fixes

* narrow release guard to release-tracked files ([e7427c2](https://github.com/hashpass-tech/hashpass.tech/commit/e7427c22ebc1109ea6e4f259720a4e217cb7cfee))





## [1.8.173](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.172...v1.8.173) (2026-07-08)


### Bug Fixes

* allow pnpm metro files in android bundle ([f379552](https://github.com/hashpass-tech/hashpass.tech/commit/f3795521fc86285c1da2215654b7dd19390cf270))





## [1.8.172](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.171...v1.8.172) (2026-07-08)


### Bug Fixes

* unblock android release bundle ([8419d2b](https://github.com/hashpass-tech/hashpass.tech/commit/8419d2beda7a99fb4f3cc5f8fa9e750946c5a5fb))





## [1.8.171](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.170...v1.8.171) (2026-07-08)


### Bug Fixes

* allow promotion PR without extra release-prep diff ([5286de7](https://github.com/hashpass-tech/hashpass.tech/commit/5286de701746edbf3ab46a223c41bbf6d0a3a880))
* prevent stale API deploys and native bundle async import ([d8ec835](https://github.com/hashpass-tech/hashpass.tech/commit/d8ec8350aac94784744883cc86789c337d777764))





## [1.8.170](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.169...v1.8.170) (2026-07-08)

### Released

* Promote develop release prep into main, including auth/OAuth fixes, mobile stability updates, dashboard polish, release tooling improvements, and coverage/test updates.

## [1.8.169](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.168...v1.8.169) (2026-07-07)


### Bug Fixes

* keep directus password login in memory ([3e78baf](https://github.com/hashpass-tech/hashpass.tech/commit/3e78baf1f2e936ced795cfa5210563754fbc8ffa))
* remove directus token persistence sink ([09aa222](https://github.com/hashpass-tech/hashpass.tech/commit/09aa222250fd2dbf9ff49193c7784b7d90f55ba7))
* sanitize directus session persistence ([5eb2750](https://github.com/hashpass-tech/hashpass.tech/commit/5eb2750ae83696b42992d2665992384b55f16e38))





## [1.8.168](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.167...v1.8.168) (2026-07-07)


### Bug Fixes

* restore native HashPass logo contrast ([b33877c](https://github.com/hashpass-tech/hashpass.tech/commit/b33877cd8679895fffb4f391ad1b256d426a4012))





## [1.8.167](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.166...v1.8.167) (2026-07-07)


### Bug Fixes

* align README versioning coverage with release versions ([c999a86](https://github.com/hashpass-tech/hashpass.tech/commit/c999a86a13b6850022d57ce1e42c76c3b48c644c))





## [1.8.166](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.165...v1.8.166) (2026-07-07)


### Bug Fixes

* **tests:** align README versioning test with dev suffix ([8350bba](https://github.com/hashpass-tech/hashpass.tech/commit/8350bbaa236358d41045744959b754fd412785dc))
* **tests:** avoid CodeQL alert in versioning test ([a30f888](https://github.com/hashpass-tech/hashpass.tech/commit/a30f8886dd9c1aa849bdd126b34b0c494115673d))







## [1.8.165](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.164...v1.8.165) (2026-07-07)


### Features

* add Codecov coverage tracking ([208d1c1](https://github.com/hashpass-tech/hashpass.tech/commit/208d1c1f81a14c557d53334ce50d8e511dfb8889))





## [1.8.164](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.163...v1.8.164) (2026-07-07)


### Bug Fixes

* add cap.js server typings ([cb60d68](https://github.com/hashpass-tech/hashpass.tech/commit/cb60d687fe1c89ae825d0b500f9e8289c7e27de1))
* hide google icon during oauth redirect ([b17137e](https://github.com/hashpass-tech/hashpass.tech/commit/b17137eaacb8995c9ebdaa273d078418800e19be))
* tighten email renderer replacement ([0b3bc64](https://github.com/hashpass-tech/hashpass.tech/commit/0b3bc6419c1574a6863dbee65b0f2bdcc6da4a00))
* unblock release typecheck and package resolution ([4470e80](https://github.com/hashpass-tech/hashpass.tech/commit/4470e8061e591a8982dd4950bcfb8923526916be))





## [1.8.163](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.162...v1.8.163) (2026-07-07)


### Bug Fixes

* scope supabase session hydration helper ([e9e289d](https://github.com/hashpass-tech/hashpass.tech/commit/e9e289da0ce41bb9075504704c3ecf16b2971f8b))
* stabilize auth and Android startup ([818a230](https://github.com/hashpass-tech/hashpass.tech/commit/818a230431a3ca607b368f4098f00fd134a170bc))





## [1.8.162](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.161...v1.8.162) (2026-07-06)


### Bug Fixes

* **auth:** align Google OAuth env aliases and release guidance ([d61ea1e](https://github.com/hashpass-tech/hashpass.tech/commit/d61ea1e8aef693c41d76e2e9acf404629ce2403f))





## [1.8.161](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.160...v1.8.161) (2026-07-06)


### Bug Fixes

* stabilize auth and local dev CORS ([7a6ea38](https://github.com/hashpass-tech/hashpass.tech/commit/7a6ea385f4d2de21a0b6ada25c6c9247d57d140e))





## [1.8.160](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.159...v1.8.160) (2026-07-06)


### Bug Fixes

* update patch hashes ([87f73ed](https://github.com/hashpass-tech/hashpass.tech/commit/87f73ed65cca6bb04498b453aa2f8875efda4b77))





## [1.8.159](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.158...v1.8.159) (2026-07-06)


### Bug Fixes

* regenerate invalid web patches ([ee08875](https://github.com/hashpass-tech/hashpass.tech/commit/ee0887532ae1c60328a0f74eade57ecf6e4811ff))





## [1.8.158](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.157...v1.8.158) (2026-07-06)


### Bug Fixes

* narrow config type exports ([2ca1495](https://github.com/hashpass-tech/hashpass.tech/commit/2ca1495fc7071af37cb0f12b9b36798068c50914))
* stabilize auth, status, and dev workflows ([60b9105](https://github.com/hashpass-tech/hashpass.tech/commit/60b91054e919915221567239ced88975f8208aa5))





## [1.8.157](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.156...v1.8.157) (2026-07-06)


### Bug Fixes

* harden web export and Android blur startup ([62ef16e](https://github.com/hashpass-tech/hashpass.tech/commit/62ef16e39c2876f84f7258ca21d5698af4458265))





## [1.8.156](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.155...v1.8.156) (2026-07-06)


### Bug Fixes

* resolve mobile event banner icon import ([8f8c711](https://github.com/hashpass-tech/hashpass.tech/commit/8f8c7118959b1f7ef75395f075a030f483397104))





## [1.8.155](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.154...v1.8.155) (2026-07-06)


### Bug Fixes

* harden mobile startup and auth flows ([5cdb763](https://github.com/hashpass-tech/hashpass.tech/commit/5cdb7634c891050e1ea672938a890a7f68b4a373))
* pass mobile changed-file typecheck ([f338004](https://github.com/hashpass-tech/hashpass.tech/commit/f338004b430555c60b2b179f4390b8435411a232))





## [1.8.154](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.153...v1.8.154) (2026-07-05)





## [1.8.153](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.152...v1.8.153) (2026-07-05)


### Bug Fixes

* stabilize status and auth startup ([6621bb2](https://github.com/hashpass-tech/hashpass.tech/commit/6621bb2f07a76767184db982d04034d6210829ce))





## [1.8.152](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.151...v1.8.152) (2026-07-05)





## [1.8.151](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.150...v1.8.151) (2026-07-05)





## [1.8.150](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.149...v1.8.150) (2026-07-04)


### Features

* add external status preview to version modal ([ff3e607](https://github.com/hashpass-tech/hashpass.tech/commit/ff3e607dd883842b58656486c1159343bca3a447))





## [1.8.149](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.148...v1.8.149) (2026-07-04)


### Bug Fixes

* harden status page and update release tooling ([47ff324](https://github.com/hashpass-tech/hashpass.tech/commit/47ff3241224736d2404bd98d9b4fcff8447b0427))
* resolve status page typecheck ([f1b36fc](https://github.com/hashpass-tech/hashpass.tech/commit/f1b36fc7d91b7e95ffa79b94723a19ba6ff85fbe))
* restore status platform import ([87c5fa1](https://github.com/hashpass-tech/hashpass.tech/commit/87c5fa15be95ad54dd7a953610e174d9305aac40))





## [1.8.148](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.147...v1.8.148) (2026-07-03)


### Bug Fixes

* **infra:** use tag-based web worker control ([6d0216c](https://github.com/hashpass-tech/hashpass.tech/commit/6d0216cbaf45cfff49108eaa4af1145d14a897e3))





## [1.8.147](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.146...v1.8.147) (2026-07-03)





## [1.8.146](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.145...v1.8.146) (2026-07-03)


### Bug Fixes

* stabilize hashpass web worker release flow ([e1c233b](https://github.com/hashpass-tech/hashpass.tech/commit/e1c233b6e28f2cc33db9c608e6df0f8d944d889e))





## [1.8.145](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.144...v1.8.145) (2026-07-03)


### Bug Fixes

* complete target api cutover and hero polish ([0aa4854](https://github.com/hashpass-tech/hashpass.tech/commit/0aa4854fcd66e172bd2a0bb5a61adaf446b864bc))





## [1.8.144](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.143...v1.8.144) (2026-07-02)


### Features

* **infra:** add dev cloudfront and workflow ARN fallback ([2c0f28c](https://github.com/hashpass-tech/hashpass.tech/commit/2c0f28cda665925e04ec67341edf156ef787a485))
* **web:** migrate hashpass web deployment to target ([aae8130](https://github.com/hashpass-tech/hashpass.tech/commit/aae81302c2688f961651ec641021e4af0aca2cd4))





## [1.8.143](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.142...v1.8.143) (2026-07-01)


### Bug Fixes

* **infra:** harden ec2 pipeline worker ([8d75955](https://github.com/hashpass-tech/hashpass.tech/commit/8d759556881d9df214631dfddb3c2c741d8627af))
* **infra:** isolate metro cache in static builds ([051643a](https://github.com/hashpass-tech/hashpass.tech/commit/051643ad7928e28fcf1659f7d210c7294cccc2db))
* **infra:** retry worker source download ([0c47295](https://github.com/hashpass-tech/hashpass.tech/commit/0c47295daba97d26165f69d05a4c123e2569f969))
* **mobile:** isolate native google signin imports ([9e3c635](https://github.com/hashpass-tech/hashpass.tech/commit/9e3c635104f6fb48db21d792c57c08614f3d6d1e))
* **release:** correct android promotion workflow heredoc ([90f7ba2](https://github.com/hashpass-tech/hashpass.tech/commit/90f7ba2e8699f6a9a31f819e74a58e08954b1fed))
* **release:** default android flow to development internal ([0fd78c5](https://github.com/hashpass-tech/hashpass.tech/commit/0fd78c548947d82637d32e26c4a4290512a399fd))
* **release:** derive alpha dispatch ref correctly ([3587064](https://github.com/hashpass-tech/hashpass.tech/commit/358706449b2349539fcb807dd7de265a8d840202))
* **release:** gate alpha on successful internal job ([2b58931](https://github.com/hashpass-tech/hashpass.tech/commit/2b5893189b862eeae62100027e324e63b667a338))
* **release:** promote alpha without rebuilding ([ce87b7e](https://github.com/hashpass-tech/hashpass.tech/commit/ce87b7e71daad46f0e470760a9531adc2c49420f))


### Features

* **infra:** add dev.hashpass.tech hosted zone ([0710559](https://github.com/hashpass-tech/hashpass.tech/commit/07105596f43aa76df143080e3888f50133c98321))
* **infra:** add target hashpass.tech web pipelines ([f4b0f32](https://github.com/hashpass-tech/hashpass.tech/commit/f4b0f322b5471b944fb2c055a73dc771f6ec2a16))
* **infra:** migrate hashpass web pipelines to ec2 worker ([02881c9](https://github.com/hashpass-tech/hashpass.tech/commit/02881c90f7db58d1f0536f7d905ed2165748e041))
* **infra:** replace codebuild with ec2 worker ([db61945](https://github.com/hashpass-tech/hashpass.tech/commit/db6194576380f6fc794a7cc58b0179433e766c41))
* **release:** auto-promote android alpha from internal ([99dfd8a](https://github.com/hashpass-tech/hashpass.tech/commit/99dfd8af26f7467667610146bd84bf428978a7a8))
* **scripts:** add shared static site build helper ([6265337](https://github.com/hashpass-tech/hashpass.tech/commit/6265337c6b19e128be6058eb45255b3e648f5214))





## [1.8.142](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.141...v1.8.142) (2026-06-28)





## [1.8.141](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.140...v1.8.141) (2026-06-28)


### Bug Fixes

* **android:** handle edge-to-edge in mobile app ([dac295c](https://github.com/hashpass-tech/hashpass.tech/commit/dac295c3b076e382026cb974d81484f382581b07))
* **android:** tighten networking schedule types ([cdb3006](https://github.com/hashpass-tech/hashpass.tech/commit/cdb300601a6abbdb0ab9c0303ca1fae972df3a1e))





## [1.8.140](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.139...v1.8.140) (2026-06-25)


### Bug Fixes

* **native:** center auth toast and pause countdown ([b4b8546](https://github.com/hashpass-tech/hashpass.tech/commit/b4b85461f9a3686717e71361725f545719e04f29))





## [1.8.139](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.138...v1.8.139) (2026-06-25)


### Bug Fixes

* **native:** use vector icon wrapper on policy screens ([32a0370](https://github.com/hashpass-tech/hashpass.tech/commit/32a0370914df384dd90cd6b7ef6090838094a72f))





## [1.8.138](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.137...v1.8.138) (2026-06-25)


### Bug Fixes

* **native:** use Ionicons subpath imports ([8117038](https://github.com/hashpass-tech/hashpass.tech/commit/8117038d27d7a21a32955d1b102118a9e4d029f2))
* **release:** enforce internal-before-alpha and privacy fallback ([9f79e1a](https://github.com/hashpass-tech/hashpass.tech/commit/9f79e1a1849b2824fe6d7874c767f8f6a1290d42))





## [1.8.137](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.136...v1.8.137) (2026-06-25)


### Bug Fixes

* **auth:** keep Google sign-in loading state inside button ([8e2e698](https://github.com/hashpass-tech/hashpass.tech/commit/8e2e698a27d004e39cb6368b4dfb534a03ba49e4))





## [1.8.136](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.135...v1.8.136) (2026-06-24)


### Bug Fixes

* **android-release:** upload Play deobfuscation files ([fed702b](https://github.com/hashpass-tech/hashpass.tech/commit/fed702bb59bee37cd7e94ed8588c5f989daed5d9))





## [1.8.135](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.134...v1.8.135) (2026-06-24)


### Bug Fixes

* **android:** support draft alpha releases ([40f8d2f](https://github.com/hashpass-tech/hashpass.tech/commit/40f8d2f3babffe2df5b295e7c2fe9d1351dd18f0))





## [1.8.134](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.133...v1.8.134) (2026-06-24)


### Bug Fixes

* **android:** select matching upload credential ([07acd69](https://github.com/hashpass-tech/hashpass.tech/commit/07acd69b0bc608ede4d3238bdb4d9052d56fbaab))





## [1.8.133](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.132...v1.8.133) (2026-06-24)


### Bug Fixes

* **web:** mirror route html into client export ([964cb00](https://github.com/hashpass-tech/hashpass.tech/commit/964cb0017cf726b6774a09b062d31bd86c4ec93c))


### Features

* **android:** support alpha closed testing releases ([00593f3](https://github.com/hashpass-tech/hashpass.tech/commit/00593f3ce8128530b9fcf8a7860d31852194bfe4))





## [1.8.132](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.131...v1.8.132) (2026-06-24)


### Bug Fixes

* **ci:** fix Metro OOM — redistribute heap from Gradle to Node on 8 GiB EC2 ([3a2fe03](https://github.com/hashpass-tech/hashpass.tech/commit/3a2fe035b9dbd8709875ee7c376f68345050d2a4))





## [1.8.131](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.130...v1.8.131) (2026-06-24)


### Bug Fixes

* **ci:** fix stop-runner killing in-progress builds due to 403 API error ([de6fd31](https://github.com/hashpass-tech/hashpass.tech/commit/de6fd3172ceb372515f04b92518033001ee30546))





## [1.8.130](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.129...v1.8.130) (2026-06-24)


### Bug Fixes

* **header:** keep background opaque (0.95) throughout scroll on native ([8f03cab](https://github.com/hashpass-tech/hashpass.tech/commit/8f03cabb5879bd48f33abb137110a6380541ae95))





## [1.8.129](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.128...v1.8.129) (2026-06-24)


### Bug Fixes

* **sidebar:** reset menu item padding so cards fill drawer width ([32538b1](https://github.com/hashpass-tech/hashpass.tech/commit/32538b1b96bc12a4e6a1543c77d3945937888c10))





## [1.8.128](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.127...v1.8.128) (2026-06-24)


### Bug Fixes

* **ci:** reduce Node+Gradle heap to prevent OOM SIGTERM on 8 GiB EC2 ([98db512](https://github.com/hashpass-tech/hashpass.tech/commit/98db512edc53f0e671d3ff6daebdb2243bfcd1be))





## [1.8.127](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.126...v1.8.127) (2026-06-24)


### Bug Fixes

* **ci:** increase Gradle heap to 4096 MiB to prevent OOM on bundle task ([e3de2ae](https://github.com/hashpass-tech/hashpass.tech/commit/e3de2ae12fe772698947f3ef748078251a666d87))
* **sidebar:** increase left padding proportionally to prevent border cutoff ([36bfa4f](https://github.com/hashpass-tech/hashpass.tech/commit/36bfa4ffe194f114476916a35a8fb4fe16694b06))





## [1.8.126](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.125...v1.8.126) (2026-06-24)


### Bug Fixes

* **header:** prevent content scroll-behind on native; add semi-transparent safe area ([054b420](https://github.com/hashpass-tech/hashpass.tech/commit/054b420c41af5e6cef1f48357fd3d24ed236bc19))





## [1.8.125](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.124...v1.8.125) (2026-06-24)


### Bug Fixes

* **sidebar:** prevent left border clipping on menu items ([8bf8b87](https://github.com/hashpass-tech/hashpass.tech/commit/8bf8b8792ca8b540f1a401b8b7142e153d3d43d9))





## [1.8.124](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.123...v1.8.124) (2026-06-24)


### Bug Fixes

* **sidebar:** responsive quick actions, accessible version display, startup crash fix ([1a33bf2](https://github.com/hashpass-tech/hashpass.tech/commit/1a33bf295e5309fc4067377e6932145097a38f9d))





## [1.8.123](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.122...v1.8.123) (2026-06-24)





## [1.8.122](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.121...v1.8.122) (2026-06-24)





## [1.8.121](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.120...v1.8.121) (2026-06-24)


### Bug Fixes

* **mobile:** route startup icons through local shim ([0e6e392](https://github.com/hashpass-tech/hashpass.tech/commit/0e6e392171d9573e581024d3f694cde1bc215e98))





## [1.8.120](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.119...v1.8.120) (2026-06-24)


### Bug Fixes

* **vector-icons:** remove duplicate globe-outline key ([bff44d9](https://github.com/hashpass-tech/hashpass.tech/commit/bff44d9a6f0dc039efcaefc8e1a838bf0ff744ae))
* **vector-icons:** resolve pre-existing TS errors caught by pre-push hook ([4ad2523](https://github.com/hashpass-tech/hashpass.tech/commit/4ad2523226e318286e4f079e69bcb93ad0143c89))
* **web:** replace @expo/vector-icons with SVG fallbacks; fix delete-account 401 ([793a068](https://github.com/hashpass-tech/hashpass.tech/commit/793a068cbe1d5cce890b7042684bf3e92a7c1878))





## [1.8.119](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.118...v1.8.119) (2026-06-24)


### Bug Fixes

* explicit any type for supabase.auth.getSession destructure ([692e7a6](https://github.com/hashpass-tech/hashpass.tech/commit/692e7a6de2bbc848ebdcaf16dffcb7d7f5694b41))
* **profile:** restore Google avatar + Member Since from Supabase session ([007695a](https://github.com/hashpass-tech/hashpass.tech/commit/007695abf4d6e122cee3fe3306299c1eb8292ec8))





## [1.8.118](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.117...v1.8.118) (2026-06-24)


### Bug Fixes

* **auth:** fix delete-account on web (Directus) + rebrand disclaimer UI ([f6706d5](https://github.com/hashpass-tech/hashpass.tech/commit/f6706d57a7bf31fb5c90fe46cd042319b5cd520d)), closes [#af0d01](https://github.com/hashpass-tech/hashpass.tech/issues/af0d01) [#ef4444](https://github.com/hashpass-tech/hashpass.tech/issues/ef4444)





## [1.8.117](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.116...v1.8.117) (2026-06-24)


### Bug Fixes

* **auth:** fix native delete-account Unauthorized + full settings i18n ([ca573bc](https://github.com/hashpass-tech/hashpass.tech/commit/ca573bc22f022d9c2d5793a308844f6350a13da8))





## [1.8.116](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.115...v1.8.116) (2026-06-24)


### Bug Fixes

* **auth:** fix native delete-account auth + add disclaimer dialog ([3b2e307](https://github.com/hashpass-tech/hashpass.tech/commit/3b2e3074f3ecb2d4694cf7a56c78b4cc4fca8969))





## [1.8.115](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.114...v1.8.115) (2026-06-24)





## [1.8.114](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.113...v1.8.114) (2026-06-24)


### Features

* **db:** rename public.users → public.user per SQL singular naming standard + add FKs ([0f4f908](https://github.com/hashpass-tech/hashpass.tech/commit/0f4f9088addf884fdf572433d12d85f078fc1a4a))





## [1.8.113](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.112...v1.8.113) (2026-06-23)


### Bug Fixes

* **types:** cast SSO_CONFIG tenant values to fix unknown type error in better-auth.ts ([4834795](https://github.com/hashpass-tech/hashpass.tech/commit/48347959e7a992be787ecfe5a78f214275f2be07))


### Features

* **db:** rename Better Auth user table to ba_users, run V004+V005 on prod ([f99af65](https://github.com/hashpass-tech/hashpass.tech/commit/f99af652e7f50b12a367bd618621e1a639d3ab1e))





## [1.8.112](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.111...v1.8.112) (2026-06-23)


### Features

* **db:** add public.users canonical user registry (V004) ([e0f9209](https://github.com/hashpass-tech/hashpass.tech/commit/e0f920914b642838c0a7885cd511e738ad560310))





## [1.8.111](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.110...v1.8.111) (2026-06-23)


### Bug Fixes

* **auth:** resolve Supabase auth user by email before deleteUser ([8e27a6d](https://github.com/hashpass-tech/hashpass.tech/commit/8e27a6d3880c04b5a487f4c25ced0e3b85f9c1e8))





## [1.8.110](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.109...v1.8.110) (2026-06-23)


### Bug Fixes

* **web:** replace Ionicons with inline SVG in update modal to fix ? glyphs ([71f5697](https://github.com/hashpass-tech/hashpass.tech/commit/71f5697b215eca9a0aa7f728dac4057baf500d31))





## [1.8.109](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.108...v1.8.109) (2026-06-23)


### Bug Fixes

* **settings:** add skipEventSegment to delete-account API call ([3bf6368](https://github.com/hashpass-tech/hashpass.tech/commit/3bf6368fc2c84b27171240af3521feb2e9e32464))





## [1.8.108](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.107...v1.8.108) (2026-06-23)


### Bug Fixes

* **mobile:** move SoftUpdateBanner to bottom to avoid notch overlap ([94d239c](https://github.com/hashpass-tech/hashpass.tech/commit/94d239c4fdc09af45dabc8f2194c020444b95670))





## [1.8.107](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.106...v1.8.107) (2026-06-23)


### Bug Fixes

* **types:** annotate setProfileUser prev param to satisfy typecheck ([7eb9e82](https://github.com/hashpass-tech/hashpass.tech/commit/7eb9e82c8577f53d87ca1b847964ae7f19e24c37))


### Features

* **mobile:** clickable app version, avatar picker fixes, native Google Sign-In docs ([4c0223c](https://github.com/hashpass-tech/hashpass.tech/commit/4c0223cefb1d2628dbc1fe163d625809d660be13))





## [1.8.106](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.105...v1.8.106) (2026-06-23)


### Bug Fixes

* **settings:** fix Delete Account by moving deletion to server-side Lambda endpoint ([cb5f520](https://github.com/hashpass-tech/hashpass.tech/commit/cb5f5204fad76951fd3853c07dec21fd0223e640))
* **types:** use getSupabaseServerForRequest in delete-account endpoint ([8c3d880](https://github.com/hashpass-tech/hashpass.tech/commit/8c3d880035728f6a2d0fb0679a02d7452ae894fa))





## [1.8.105](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.104...v1.8.105) (2026-06-23)


### Bug Fixes

* **networking:** add missing useEvent import in NetworkingView ([04c7ae2](https://github.com/hashpass-tech/hashpass.tech/commit/04c7ae218e0836db667c7af3485c8151dbef031a))
* **networking:** annotate remaining implicit-any params in NetworkingView ([ba78d54](https://github.com/hashpass-tech/hashpass.tech/commit/ba78d546d1e8f866765b7534068d1cf084dbf538))
* **networking:** fix pre-existing type errors in NetworkingView ([246107d](https://github.com/hashpass-tech/hashpass.tech/commit/246107d1d61c290943f59dc81e7a430379103951))
* **networking:** suppress SDK 53 vector-icons type lag and copilot handleNth type mismatch ([29e3512](https://github.com/hashpass-tech/hashpass.tech/commit/29e351252f1d11297454e8b25a7d68835377eeb9))





## [1.8.104](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.103...v1.8.104) (2026-06-23)


### Bug Fixes

* **auth:** clear Google cached account on sign-out and cache clear ([3dfc138](https://github.com/hashpass-tech/hashpass.tech/commit/3dfc138e775c46c5d16f4505520a339f5ea732eb))
* **types:** add ts-ignore for Ionicons import in settings.tsx (SDK 53 lag) ([d7715c7](https://github.com/hashpass-tech/hashpass.tech/commit/d7715c77f0733e847ddba2203afc11654215ec72))





## [1.8.103](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.102...v1.8.103) (2026-06-23)


### Bug Fixes

* **types:** add ts-ignore for Ionicons named import in PrivacyTermsModal (SDK 53 lag) ([5608f37](https://github.com/hashpass-tech/hashpass.tech/commit/5608f3737a84d83cb234edd894a609e3ec6bd7f9))
* **ui:** move close icon to right in PrivacyTermsModal to match all other drawers ([d574161](https://github.com/hashpass-tech/hashpass.tech/commit/d57416193ec198fbfde38a887e4d7f9e6650cb9e))





## [1.8.102](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.101...v1.8.102) (2026-06-23)





## [1.8.101](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.100...v1.8.101) (2026-06-23)


### Bug Fixes

* **auth:** switch Google Sign-In plugin to no-Firebase mode, fix webClientId ([06b7789](https://github.com/hashpass-tech/hashpass.tech/commit/06b77896f5d36ce88c07334a5ca72a6ec67e4f43))





## [1.8.100](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.99...v1.8.100) (2026-06-23)





## [1.8.99](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.98...v1.8.99) (2026-06-23)


### Bug Fixes

* **versioning:** track nativeVersion separately from web version in update-policy.json ([003f811](https://github.com/hashpass-tech/hashpass.tech/commit/003f8119e4e721764a30ef78b31dca4d2a49285e))





## [1.8.98](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.97...v1.8.98) (2026-06-23)


### Bug Fixes

* **ui:** revert to named Ionicons import — deep path unresolvable by Metro ([7e6a1c4](https://github.com/hashpass-tech/hashpass.tech/commit/7e6a1c4db54a18219e5ce7b430f8ecdb55a723d3))





## [1.8.97](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.96...v1.8.97) (2026-06-23)


### Bug Fixes

* **ui:** use default import for Ionicons to satisfy TS module resolution ([f20f363](https://github.com/hashpass-tech/hashpass.tech/commit/f20f3636107bd01afbde7c62088bade1248aa3bb))


### Features

* **ui:** use alert-circle and arrow-forward-circle icons in update dialog ([b082445](https://github.com/hashpass-tech/hashpass.tech/commit/b082445a6c2399290b0cd9db4121f3e5190059b4))





## [1.8.96](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.95...v1.8.96) (2026-06-23)


### Bug Fixes

* **ci:** remove deprecated --non-interactive flag from expo prebuild ([40dba25](https://github.com/hashpass-tech/hashpass.tech/commit/40dba253d4f23bb3f7f13937fd023a26c82773ce))





## [1.8.95](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.94...v1.8.95) (2026-06-23)





## [1.8.94](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.93...v1.8.94) (2026-06-23)


### Features

* **auth:** add native Google Sign-In SDK alongside browser-based fallback ([3c60365](https://github.com/hashpass-tech/hashpass.tech/commit/3c6036569907367b2ff9e8c6823b6db686163011))





## [1.8.93](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.92...v1.8.93) (2026-06-23)





## [1.8.92](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.91...v1.8.92) (2026-06-23)


### Bug Fixes

* **auth:** try token_hash first in OTP verify; stop only on expired error ([81a2b2d](https://github.com/hashpass-tech/hashpass.tech/commit/81a2b2d5d59462f722a536494d3f55535a8a6d5d))
* **ci:** re-enable infra-deploy push trigger with Route53/CloudFront/ACM IAM permissions ([d31e8ae](https://github.com/hashpass-tech/hashpass.tech/commit/d31e8ae05e278ae2789361118254308a61cc780e))





## [1.8.91](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.90...v1.8.91) (2026-06-23)


### Bug Fixes

* **ci:** disable auto-trigger on infra-deploy, keep manual-only ([2e5b39c](https://github.com/hashpass-tech/hashpass.tech/commit/2e5b39cbaf16ac3e3584569294a814c978ce8f3c))





## [1.8.90](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.89...v1.8.90) (2026-06-23)


### Bug Fixes

* **ci:** extract only gitleaks binary to prevent README.md false positive ([dee71c7](https://github.com/hashpass-tech/hashpass.tech/commit/dee71c78e23e1554d133aa5e3f35df7be7146335))





## [1.8.89](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.88...v1.8.89) (2026-06-23)


### Bug Fixes

* **otp:** use email+token verify path to bypass token_hash GoTrue issue ([d4979ab](https://github.com/hashpass-tech/hashpass.tech/commit/d4979ab0a1d65e0b608bf73539dac65ab3eff5b0))





## [1.8.88](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.87...v1.8.88) (2026-06-23)


### Bug Fixes

* **toast:** inset progress bar from card corners to prevent overflow ([0b02e6f](https://github.com/hashpass-tech/hashpass.tech/commit/0b02e6fe8b7b71ea27d595ee264973088b9a95e7))
* **toast:** remove duplicate height property in progressBar style ([f0579ad](https://github.com/hashpass-tech/hashpass.tech/commit/f0579ad764e7c912676af5d6ea991b2b530afb96))





## [1.8.87](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.86...v1.8.87) (2026-06-23)


### Bug Fixes

* **auth:** add clearCode translations + fix infra deploy IAM role ([39084dc](https://github.com/hashpass-tech/hashpass.tech/commit/39084dcbcc925638d28b9d02d3035d1c23ccf80a))
* **auth:** remove remaining stale freshTokenHash/freshVerificationType refs ([2c7ceed](https://github.com/hashpass-tech/hashpass.tech/commit/2c7ceedf03cf0cd5c68589ac29b46188355cb8f5))
* **auth:** use stored token_hash for OTP verify + fix dark mode tab contrast ([265f162](https://github.com/hashpass-tech/hashpass.tech/commit/265f1621f41087e59fb848313226e78c2b550553))
* **backtotop:** add explicit types for locale array callbacks ([da70210](https://github.com/hashpass-tech/hashpass.tech/commit/da70210867961fecea2c18724bd7d4ea613ccfb8))
* **web:** remove console spam, fix THREE.Clock deprecation, clean up DevTools hook ([c54f16b](https://github.com/hashpass-tech/hashpass.tech/commit/c54f16b3007ff48a284db3d062b58bd9ba0daf8e))
* **web:** THREE.Timer uses getElapsed() not getElapsedTime() ([52f952d](https://github.com/hashpass-tech/hashpass.tech/commit/52f952d49b7b5b79074f248817c2e0fe91303f03))


### Features

* **landing:** add sign-in button to bottom floating FAB column ([898be18](https://github.com/hashpass-tech/hashpass.tech/commit/898be18f1cbd646b06440b2066b78ba9f1a60351))





## [1.8.86](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.85...v1.8.86) (2026-06-23)





## [1.8.85](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.84...v1.8.85) (2026-06-23)


### Bug Fixes

* **auth:** wrap OTP digit TextInputs in View to fix web layout overflow ([7cacc5c](https://github.com/hashpass-tech/hashpass.tech/commit/7cacc5c39cb7b2ed51cc16edf7e89329076d7754))





## [1.8.84](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.83...v1.8.84) (2026-06-23)


### Bug Fixes

* **auth:** bypass Supabase JS client for OTP verify + individual digit inputs ([13586cf](https://github.com/hashpass-tech/hashpass.tech/commit/13586cf150cdf69431bcf36d42d056c82258a551))





## [1.8.83](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.82...v1.8.83) (2026-06-23)


### Features

* **updates:** fix native version check URL and add manual update check ([2514d1c](https://github.com/hashpass-tech/hashpass.tech/commit/2514d1c067e7356b629ecb53f79b9d86c81e0b7c))





## [1.8.82](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.81...v1.8.82) (2026-06-23)


### Bug Fixes

* **auth:** use anon-key client for OTP token_hash verification ([1fe3c34](https://github.com/hashpass-tech/hashpass.tech/commit/1fe3c34c79c05da3a9fafef1a09c7c5b5f2094af))





## [1.8.81](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.80...v1.8.81) (2026-06-22)


### Bug Fixes

* **auth:** verify OTP client-side to avoid GoTrue service-role rejection ([b040816](https://github.com/hashpass-tech/hashpass.tech/commit/b040816cdd576f6266099969ebfea7f13d4cb3ac))
* **typecheck:** handle multi-line named imports in typecheck-changed regex ([935883c](https://github.com/hashpass-tech/hashpass.tech/commit/935883c8b6733572931337dd99ecfc4c6f433281))





## [1.8.80](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.79...v1.8.80) (2026-06-22)


### Bug Fixes

* **typecheck:** prevent cross-line import regex match in typecheck-changed script ([6da69a5](https://github.com/hashpass-tech/hashpass.tech/commit/6da69a51270715f218696eb9a4c897fdca5c24dc))


### Features

* **native:** add native app update notification with soft prompt and hard block ([16a09b7](https://github.com/hashpass-tech/hashpass.tech/commit/16a09b7d59827ec874db9c8cf976ea9af4e8b3da))





## [1.8.79](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.78...v1.8.79) (2026-06-22)


### Bug Fixes

* **api:** remove email from verifyOtp token_hash call ([513cca2](https://github.com/hashpass-tech/hashpass.tech/commit/513cca2766713fe55763e54491576156e19b293c))





## [1.8.78](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.77...v1.8.78) (2026-06-22)


### Bug Fixes

* **api:** resolve OTP 401 by adding BSL service role key to core profile lookup ([de77f2b](https://github.com/hashpass-tech/hashpass.tech/commit/de77f2b571afd209cd4b57a03f6f69c08af94b95))





## [1.8.77](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.76...v1.8.77) (2026-06-22)


### Bug Fixes

* **auth:** enable PKCE flow and fix native relay for magic link on Android ([b8ed0a1](https://github.com/hashpass-tech/hashpass.tech/commit/b8ed0a14a831a04244c757af32bf28db2d06e8e9))





## [1.8.76](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.75...v1.8.76) (2026-06-22)


### Bug Fixes

* **auth:** use Android Intent URL for native relay in Chrome Custom Tabs ([3921d6f](https://github.com/hashpass-tech/hashpass.tech/commit/3921d6fd6abf551fa9983cb2eee087139f70791c))





## [1.8.75](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.74...v1.8.75) (2026-06-22)


### Bug Fixes

* **auth:** detect web PKCE code as passwordless, add native relay fallback UI ([60b94f3](https://github.com/hashpass-tech/hashpass.tech/commit/60b94f399fec305f63ebe9f6fe91be32c26e89bc))





## [1.8.74](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.73...v1.8.74) (2026-06-22)


### Bug Fixes

* **auth:** resolve OTP CORS 401, native magic link relay and PKCE callback ([a09308c](https://github.com/hashpass-tech/hashpass.tech/commit/a09308c2f373043faac463e7b97c003e13e50f6d))





## [1.8.73](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.72...v1.8.73) (2026-06-22)


### Bug Fixes

* **native:** guard window.addEventListener with Platform.OS and fix avatar SVG on Android ([46c4e30](https://github.com/hashpass-tech/hashpass.tech/commit/46c4e30b4f8b3cf6b27e7e4f65a72f178a278c12))





## [1.8.72](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.71...v1.8.72) (2026-06-22)


### Bug Fixes

* **dashboard:** convert Header outer View to RNAnimated.View for borderWidth and shadowOpacity ([b8ef724](https://github.com/hashpass-tech/hashpass.tech/commit/b8ef72487efba7f66165fdf4126593708330d7ac))





## [1.8.71](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.70...v1.8.71) (2026-06-22)


### Bug Fixes

* **dashboard:** use RNAnimated.View to fix crash after Google auth on native ([b0d3468](https://github.com/hashpass-tech/hashpass.tech/commit/b0d34680439d56a1be97138ec7713f7aeab501b9))





## [1.8.70](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.69...v1.8.70) (2026-06-22)


### Bug Fixes

* **auth:** avoid logging complex objects in native OAuth callback ([d7c8c71](https://github.com/hashpass-tech/hashpass.tech/commit/d7c8c715707b62c818138217c0b21983befa9773))





## [1.8.69](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.68...v1.8.69) (2026-06-22)


### Bug Fixes

* **notifications:** guard Notification API access on native ([d865259](https://github.com/hashpass-tech/hashpass.tech/commit/d865259aa83e85232c9a32087144e42037e458c2))





## [1.8.68](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.67...v1.8.68) (2026-06-22)


### Bug Fixes

* **auth:** guard window.location in handleOAuthCallback for native ([9a01750](https://github.com/hashpass-tech/hashpass.tech/commit/9a01750c20e4ff3474dfeb3135315900916d315a))





## [1.8.67](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.66...v1.8.67) (2026-06-21)


### Bug Fixes

* **auth:** use HTTPS web relay for native OAuth callback instead of hashpass:// 302 ([401225c](https://github.com/hashpass-tech/hashpass.tech/commit/401225c55504bee907ef55428b4743fe35d56dd6))





## [1.8.66](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.65...v1.8.66) (2026-06-21)


### Bug Fixes

* **auth:** encode native_callback in OAuth state param and harden magic link URL ([91205d2](https://github.com/hashpass-tech/hashpass.tech/commit/91205d22397448ecc21d0948213a9a0bd200c74d))





## [1.8.65](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.64...v1.8.65) (2026-06-21)


### Bug Fixes

* **auth:** use API base URL for native OAuth and fix magic link localhost fallback ([4e34de5](https://github.com/hashpass-tech/hashpass.tech/commit/4e34de5dad6d24fdda8279fe20b6bd73020be55d))





## [1.8.64](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.63...v1.8.64) (2026-06-21)


### Bug Fixes

* **auth:** route native Google OAuth through web relay to avoid Directus config error ([eed321e](https://github.com/hashpass-tech/hashpass.tech/commit/eed321e28a6f3ab9a7e9b6a6d94775b51adf6a7b))





## [1.8.63](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.62...v1.8.63) (2026-06-21)


### Bug Fixes

* **android:** derive versionCode from semver in app.json ([50f0816](https://github.com/hashpass-tech/hashpass.tech/commit/50f0816bc79f007ab657b37120ae862dfe6f5b14))





## [1.8.62](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.61...v1.8.62) (2026-06-21)


### Bug Fixes

* **ci:** increase EC2 runner startup wait from 30s to 75s ([797b019](https://github.com/hashpass-tech/hashpass.tech/commit/797b01951dcc97d9390284f713a5a069c4a44870))





## [1.8.61](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.60...v1.8.61) (2026-06-21)


### Bug Fixes

* **ci:** export PATH immediately after ccache binary download ([4142382](https://github.com/hashpass-tech/hashpass.tech/commit/4142382db3896392a622b5aa119d6bab8d7d2b23))





## [1.8.60](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.59...v1.8.60) (2026-06-21)


### Performance Improvements

* **ci:** preserve android/ across runs for incremental Gradle builds ([a73588e](https://github.com/hashpass-tech/hashpass.tech/commit/a73588eae88db8f44d75d6be4d8cec43d0f0f1e8))





## [1.8.59](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.58...v1.8.59) (2026-06-21)


### Bug Fixes

* **ci:** gracefully skip sudo when no-new-privileges flag is set on EC2 runner ([7a7b37d](https://github.com/hashpass-tech/hashpass.tech/commit/7a7b37d2ac30817d16eb4c3c89d7da72c5996fc1))





## [1.8.58](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.57...v1.8.58) (2026-06-21)


### Bug Fixes

* **ci:** correct heredoc indentation and use env-var for ccache init script ([aa1e0c0](https://github.com/hashpass-tech/hashpass.tech/commit/aa1e0c08cdd4a361c7272f4791344d20c4a41d49))





## [1.8.57](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.56...v1.8.57) (2026-06-21)


### Performance Improvements

* **ci:** add ccache for CMake and fix Gradle property duplication ([745fab3](https://github.com/hashpass-tech/hashpass.tech/commit/745fab39c5a89a9454e0bdae566228a2705824ad))





## [1.8.56](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.55...v1.8.56) (2026-06-21)


### Bug Fixes

* **auth:** read EXPO_PUBLIC_AUTH_PROVIDER so native bundle picks up directus provider ([d990788](https://github.com/hashpass-tech/hashpass.tech/commit/d990788aadf5de55f9e86b1baee3a57cdfef9a24))





## [1.8.55](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.54...v1.8.55) (2026-06-20)


### Bug Fixes

* **ci:** replace runner online poll with 30s sleep ([42d89b8](https://github.com/hashpass-tech/hashpass.tech/commit/42d89b8fa6f9019d1a86c152e19fa81fb1d46f6c))





## [1.8.54](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.53...v1.8.54) (2026-06-20)


### Bug Fixes

* **ci:** add actions:read permission to start-runner job ([fd31155](https://github.com/hashpass-tech/hashpass.tech/commit/fd31155096ce160e13dc2842ebda26f890378bbc))





## [1.8.53](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.52...v1.8.53) (2026-06-20)


### Bug Fixes

* **ci:** set AUTH_PROVIDER=directus for native builds; use EXPO_PUBLIC_SITE_URL for Directus OAuth relay ([7a8d39f](https://github.com/hashpass-tech/hashpass.tech/commit/7a8d39fb74cee751b562931551b60bd5331ee3dd))





## [1.8.52](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.51...v1.8.52) (2026-06-20)


### Bug Fixes

* **native:** use Directus OAuth flow on native and fix toast overflow ([160dd26](https://github.com/hashpass-tech/hashpass.tech/commit/160dd26bd9d3dcc81312c7aec44b04b3a1100910))
* **typecheck:** stub value imports as declare class so they work as types too ([f18c339](https://github.com/hashpass-tech/hashpass.tech/commit/f18c339d3147ded27cf95d6744c3995a09bc2c90))
* **typecheck:** use const:any for value stubs, declare class only for new-called imports ([d413599](https://github.com/hashpass-tech/hashpass.tech/commit/d4135999e55b46d0ced2c6ff0ef611f30d4825df))
* **typecheck:** use declare function for function stubs, declare class only for new-called imports ([a27f456](https://github.com/hashpass-tech/hashpass.tech/commit/a27f456c2ca1bf20d76f78fc13acb042f535bbf0))
* **typecheck:** use import type for type-only imports, skip web-app from mobile typecheck ([25b39f8](https://github.com/hashpass-tech/hashpass.tech/commit/25b39f8fbfb454997b49575e142da6302e436bd0))





## [1.8.51](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.50...v1.8.51) (2026-06-20)


### Bug Fixes

* **auth:** fix Google OAuth and magic-link redirecting to localhost/Supabase domain on native ([a206a2e](https://github.com/hashpass-tech/hashpass.tech/commit/a206a2ef3ff1f8f8ead12c5e71c8f458427bbc6e))





## [1.8.50](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.49...v1.8.50) (2026-06-19)


### Performance Improvements

* **ci:** skip pnpm install when lock file unchanged ([2d94b76](https://github.com/hashpass-tech/hashpass.tech/commit/2d94b76057c2e3ffcde39a16ea2612f3d426ce90))





## [1.8.49](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.48...v1.8.49) (2026-06-19)


### Bug Fixes

* **mobile:** make native toasts opaque and visually distinct ([c0110e4](https://github.com/hashpass-tech/hashpass.tech/commit/c0110e4ab7b45024e171125e591d7ef2d89a5e18)), closes [#1E1E1](https://github.com/hashpass-tech/hashpass.tech/issues/1E1E1) [#121212](https://github.com/hashpass-tech/hashpass.tech/issues/121212) [#2C2C2](https://github.com/hashpass-tech/hashpass.tech/issues/2C2C2)





## [1.8.48](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.47...v1.8.48) (2026-06-19)


### Performance Improvements

* **ci:** reduce Android build time — drop --stacktrace, add config cache ([b9b2939](https://github.com/hashpass-tech/hashpass.tech/commit/b9b2939af6474d96b7a5e8d7d33ad3b6949c6724))





## [1.8.47](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.46...v1.8.47) (2026-06-19)


### Bug Fixes

* **auth:** correct OAuth/magic-link redirect URL on native + center dialog ([7b650c4](https://github.com/hashpass-tech/hashpass.tech/commit/7b650c474de6824a170a5b3b27309cb55b574a0e))





## [1.8.46](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.45...v1.8.46) (2026-06-19)


### Bug Fixes

* **ci:** exclude version field from prebuild hash to enable incremental builds ([4db87bc](https://github.com/hashpass-tech/hashpass.tech/commit/4db87bc2f7f7752c47392f998b6f696b1347cdb2))





## [1.8.45](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.44...v1.8.45) (2026-06-19)


### Bug Fixes

* **landing:** correct hero logo in light mode and prevent tagline displacement ([6f650f4](https://github.com/hashpass-tech/hashpass.tech/commit/6f650f469b78b7aa2136d3a6e8463328a0526525))





## [1.8.44](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.43...v1.8.44) (2026-06-19)


### Bug Fixes

* **landing:** reserve tagline height to prevent logo displacement on load ([ecb8ca3](https://github.com/hashpass-tech/hashpass.tech/commit/ecb8ca39b78cdb0b05b3e8944de251ce45055786))





## [1.8.43](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.42...v1.8.43) (2026-06-19)


### Bug Fixes

* **ci:** cap Gradle heap at 3072 MiB on t3a.large to prevent OOM ([d2bfd0c](https://github.com/hashpass-tech/hashpass.tech/commit/d2bfd0c1ecdc70cc36054e5ae92efd7691c405d8))
* use pure white logo for footer on dark mode web for better contrast ([750b401](https://github.com/hashpass-tech/hashpass.tech/commit/750b401db1e4b03a28f01f8d81871389f0ddec91))





## [1.8.42](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.41...v1.8.42) (2026-06-19)


### Bug Fixes

* **auth:** guard window.localStorage access on native to fix Google OAuth and magic link ([50a44bd](https://github.com/hashpass-tech/hashpass.tech/commit/50a44bd007b2c043c2810efbd5731b5038cabf61))
* **ci:** add queue grace period to stop-runner before shutting down EC2 ([e9733b9](https://github.com/hashpass-tech/hashpass.tech/commit/e9733b96ba86787bfb0ddb7cc2e2b8648d9edd13))





## [1.8.41](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.40...v1.8.41) (2026-06-19)


### Bug Fixes

* filter out "null" string from window.location.origin on native ([9d0ef6f](https://github.com/hashpass-tech/hashpass.tech/commit/9d0ef6f10dd627081bc7b0f90bfbeb15633f5faf))
* include type augmentation files in partial typecheck temp dir ([328988d](https://github.com/hashpass-tech/hashpass.tech/commit/328988dcbf5a7411646faaf6a3dd37862bec96b6))





## [1.8.38](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.37...v1.8.38) (2026-06-19)





## [1.8.40] - 2026-06-19

### Released
- Version 1.8.40 release

### Technical Details
- Version: 1.8.40
- Release Type: stable
- Build Number: 202606190052
- Release Date: 2026-06-19T00:52:12.232Z


## [1.8.39] - 2026-06-19

### Released
- Version 1.8.39 release

### Technical Details
- Version: 1.8.39
- Release Type: stable
- Build Number: 202606190047
- Release Date: 2026-06-19T00:47:46.118Z


## [1.8.36](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.35...v1.8.36) (2026-06-18)





## [1.8.37] - 2026-06-19

### Released
- Fixed native light-mode auth contrast and web logo selection

### Technical Details
- Version: 1.8.37
- Release Type: stable
- Build Number: 202606190008
- Release Date: 2026-06-19T00:08:26.955Z


## [1.8.35](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.34...v1.8.35) (2026-06-18)

### Released
- Fixed native magic link and Google sign-in handling so callback codes are exchanged for a session on Android.
- Improved the native auth card layout and feedback messages so the flow stays centered and readable.
- Added regression tests for native Supabase redirect and OAuth code exchange.

## [1.8.34](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.33...v1.8.34) (2026-06-18)





## [1.8.33](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.32...v1.8.33) (2026-06-18)





## [1.8.32](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.31...v1.8.32) (2026-06-18)





## [1.8.28](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.27...v1.8.28) (2026-06-18)





## [1.8.31] - 2026-06-18

### Released
- Add focused mobile release typecheck gate

### Technical Details
- Version: 1.8.31
- Release Type: stable
- Build Number: 202606182046
- Release Date: 2026-06-18T20:46:55.217Z


## [1.8.30] - 2026-06-18

### Released
- Testimonials avatar crash fix

### Technical Details
- Version: 1.8.30
- Release Type: stable
- Build Number: 202606182026
- Release Date: 2026-06-18T20:26:46.872Z


## [1.8.29] - 2026-06-18

### Released
- Web hero subtitle contrast fix

### Technical Details
- Version: 1.8.29
- Release Type: stable
- Build Number: 202606181934
- Release Date: 2026-06-18T19:34:03.182Z


## [1.8.27](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.26...v1.8.27) (2026-06-18)





## [1.8.26](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.25...v1.8.26) (2026-06-18)


### Bug Fixes

* pass isDesktopLayout to getStyles to prevent startup crash on Android ([32c84c7](https://github.com/hashpass-tech/hashpass.tech/commit/32c84c7375abc43d217e2daaa79044d6edfb9976))





## [1.8.25](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.24...v1.8.25) (2026-06-18)


### Bug Fixes

* align supabase native callback ([bdb3b9d](https://github.com/hashpass-tech/hashpass.tech/commit/bdb3b9d488603343616e8358b98c4e1ad7337e72))





## [1.8.24](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.23...v1.8.24) (2026-06-18)


### Bug Fixes

* native auth screen layout, Google OAuth via WebBrowser, and Supabase env ([dab0db1](https://github.com/hashpass-tech/hashpass.tech/commit/dab0db12259083c9540c343eb41caa62657f79cf))





## [1.8.22](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.21...v1.8.22) (2026-06-18)


### Bug Fixes

* native landing page — transparent logos, scroll crash, FlipCard 3D, card layout ([140cb74](https://github.com/hashpass-tech/hashpass.tech/commit/140cb7404322422d54eed4a7a6cb1bd3f9fbc5c4))





## [1.8.23] - 2026-06-18

### Released
- Android launcher branding refresh: HASHPASS name and icon

### Technical Details
- Version: 1.8.23
- Release Type: stable
- Build Number: 202606181630
- Release Date: 2026-06-18T16:30:35.043Z


## [1.8.21](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.20...v1.8.21) (2026-06-18)





## [1.8.20](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.19...v1.8.20) (2026-06-18)


### Bug Fixes

* guard window APIs in useIsMobile and fix babel preset for web CI ([761b6cd](https://github.com/hashpass-tech/hashpass.tech/commit/761b6cdefcc901b7d3a0b47cae2330e0e4c197f5))





## [1.8.19](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.18...v1.8.19) (2026-06-18)


### Bug Fixes

* revert to original babel config for native builds ([d1bb33b](https://github.com/hashpass-tech/hashpass.tech/commit/d1bb33bcd3815703a801826f44fa028723328ac1))





## [1.8.18](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.17...v1.8.18) (2026-06-18)


### Bug Fixes

* restore reanimated-before-worklets babel plugin ordering on native ([df072b0](https://github.com/hashpass-tech/hashpass.tech/commit/df072b0ea05ac5baae96c34da8a6f27da9527532))





## [1.8.17](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.16...v1.8.17) (2026-06-18)





## [1.8.16](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.15...v1.8.16) (2026-06-18)


### Bug Fixes

* split GlowingEffect for native and fix babel web CI resolution ([b3bae78](https://github.com/hashpass-tech/hashpass.tech/commit/b3bae78170c4a021ab51ef43f53910c24cf72e91))





## [1.8.15](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.14...v1.8.15) (2026-06-18)


### Bug Fixes

* pre-resolve react-native-worklets/plugin in babel.config.js to fix CI web build ([7dda78a](https://github.com/hashpass-tech/hashpass.tech/commit/7dda78a84bec4f74e8519dfdde8fa5a5ed9fbc7a))





## [1.8.14](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.13...v1.8.14) (2026-06-17)


### Bug Fixes

* replace web-only HTML elements with React Native equivalents for Android ([ec939de](https://github.com/hashpass-tech/hashpass.tech/commit/ec939de429d4225017685c8b4ba57962241e0238))





## [1.8.13](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.12...v1.8.13) (2026-06-17)


### Bug Fixes

* clear Metro cache before Amplify builds to avoid stale absolute-path entries ([ee5f58d](https://github.com/hashpass-tech/hashpass.tech/commit/ee5f58de35473638390555dc8b048e3f841b810f))





## [1.8.12](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.11...v1.8.12) (2026-06-17)


### Bug Fixes

* align root package.json expo versions with mobile-app to fix duplicate lockfile entries ([eabcd01](https://github.com/hashpass-tech/hashpass.tech/commit/eabcd01028c20546f5014820df3dfce0c934daee))





## [1.8.11](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.10...v1.8.11) (2026-06-17)


### Bug Fixes

* **mobile:** replace LampBrandBanner framer-motion with native Image/View ([71c42b9](https://github.com/hashpass-tech/hashpass.tech/commit/71c42b95f277a734d625974ac76b6d07dc3f0696))





## [1.8.10](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.9...v1.8.10) (2026-06-17)


### Bug Fixes

* **mobile:** replace web-only Framer Motion components with native equivalents ([f86f4f9](https://github.com/hashpass-tech/hashpass.tech/commit/f86f4f9a1a8394448530048d37424800ccdb6cec))





## [1.8.9](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.8...v1.8.9) (2026-06-17)





## [1.8.8](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.7...v1.8.8) (2026-06-17)


### Bug Fixes

* **android-plugin:** resolve @expo/config-plugins through expo in pnpm workspace ([0d605dc](https://github.com/hashpass-tech/hashpass.tech/commit/0d605dc7fcd1adce292654d159d5fb409bd78692))
* **android:** move expo-dev-client to devDependencies to prevent launch crash ([531e33f](https://github.com/hashpass-tech/hashpass.tech/commit/531e33fda8ee1308bfae41bc650b4282c4a55c8f))
* **auth:** replace ? placeholder icons with wallet and globe on feature slides ([02fde23](https://github.com/hashpass-tech/hashpass.tech/commit/02fde231f705f01927454c4dd3a5b924e772d79d))
* downgrade framer-motion to 11.x for stability ([614a57b](https://github.com/hashpass-tech/hashpass.tech/commit/614a57b983bd5719f9df53968664cdf26ac4bcb2))
* resolve Android launch crash by aligning Expo SDK 53 package versions ([903e2cd](https://github.com/hashpass-tech/hashpass.tech/commit/903e2cd022cc714065ae0bad554dbaf82fc88d1e))





## [1.8.7](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.6...v1.8.7) (2026-06-17)


### Bug Fixes

* **android:** move react-native-worklets to devDependencies to prevent libworklets.so startup crash ([4ab9c2b](https://github.com/hashpass-tech/hashpass.tech/commit/4ab9c2b028b6c6a4efe1bad0c3b2563c7b0a869b))
* **auth:** show shader hero behind desktop left pane, keep text white ([a37a5da](https://github.com/hashpass-tech/hashpass.tech/commit/a37a5da275bf64781b2146de1166088507183819))
* **auth:** theme-aware Welcome/subtitle/back-arrow in desktop layout ([4fbfed3](https://github.com/hashpass-tech/hashpass.tech/commit/4fbfed3c4f36c236f8bb37c4799672496f2f2ae6)), closes [#eef0f5](https://github.com/hashpass-tech/hashpass.tech/issues/eef0f5)
* **mobile:** restore required worklets dep and disable New Architecture ([0f69b22](https://github.com/hashpass-tech/hashpass.tech/commit/0f69b222cea5f00b5fe98afc724015959b91b0bb))





## [1.8.6](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.5...v1.8.6) (2026-06-17)


### Bug Fixes

* add metro-cache as direct dep so FileStore is resolvable in pnpm ([a163706](https://github.com/hashpass-tech/hashpass.tech/commit/a1637060633ab230719159c33d4ae31d04c0ff4d))
* **auth:** force white color on back arrow, Welcome title, and subtitle ([0ef2ec6](https://github.com/hashpass-tech/hashpass.tech/commit/0ef2ec6fc3a3e4e3a9f3bad97cf2eece29bf1348))
* **mobile-ci:** fix Metro OOM, add incremental prebuild cache, EC2 idle shutdown + auto-start ([dfd450b](https://github.com/hashpass-tech/hashpass.tech/commit/dfd450b461ac5d4b7146d1dd283800fe7f469394))
* **mobile-ci:** increase EC2 idle shutdown timeout to 30 minutes ([a8f9aa7](https://github.com/hashpass-tech/hashpass.tech/commit/a8f9aa72b7dba149bfd4d50db6f2263ec9617db8))
* **mobile-ci:** set NODE_OPTIONS at job env level, restore Xmx4g for t3a.large ([0d305ce](https://github.com/hashpass-tech/hashpass.tech/commit/0d305ce00467c96010a494d5cb0a31bd318e8c5c))
* **mobile:** resolve Android launch crash from conflicting worklets native module ([e547f88](https://github.com/hashpass-tech/hashpass.tech/commit/e547f8826a67980c7ea64cbaf52324cc687e56f9))


### Features

* **mobile:** local Android signing via config/android-signing.env ([e5eabe0](https://github.com/hashpass-tech/hashpass.tech/commit/e5eabe0b938c4772f61d1179dce0d98cf5afefa9))


### Performance Improvements

* **mobile-ci:** persist Metro transform cache on EC2 EBS between builds ([4d33267](https://github.com/hashpass-tech/hashpass.tech/commit/4d332670a1495ce79cfce84069dea3e7dcb7bcc4))
* **mobile-ci:** raise heap limits for t3a.xlarge (16 GiB / 4 vCPU) ([9dd9b26](https://github.com/hashpass-tech/hashpass.tech/commit/9dd9b261f8aaa244b2f5db6cb93ab4b644779815))





## [1.8.5](https://github.com/hashpass-tech/hashpass.tech/compare/v1.8.4...v1.8.5) (2026-06-16)


### Bug Fixes

* **ci:** expose android gradle output in fastlane ([101f7b8](https://github.com/hashpass-tech/hashpass.tech/commit/101f7b8ef2492608890e815b91fae7d945511652))
* **ci:** install eas cli for expo releases ([f5d438f](https://github.com/hashpass-tech/hashpass.tech/commit/f5d438ffd07df48d9838f6346567969a8f4c5c4b))
* **ci:** make mobile release workflow parseable ([7425686](https://github.com/hashpass-tech/hashpass.tech/commit/7425686ac9e3f8d33c5d0b4c5d70d26160458c9a))
* **ci:** move mobile runner tool cache into writable path ([a199995](https://github.com/hashpass-tech/hashpass.tech/commit/a1999952171137013ed235f767e3f548af5a63fd))
* **ci:** use hosted tool cache on mobile runner ([7db26d4](https://github.com/hashpass-tech/hashpass.tech/commit/7db26d4cc8d31c152d52caedb724a5a48a7cac85))
* **mobile-release:** embed Supabase env at build time + optimize Gradle parallelism ([efc63a4](https://github.com/hashpass-tech/hashpass.tech/commit/efc63a4c99576e46547c7b0eab1a4364578b92c6))
* **mobile-release:** security hardening and dev build env fixes ([6bc8929](https://github.com/hashpass-tech/hashpass.tech/commit/6bc8929718137ab2a300b95765a5a4151e0d0f2a))


### Features

* **ci:** recover android signing secrets from expo ([f6b7666](https://github.com/hashpass-tech/hashpass.tech/commit/f6b76666b8bebddd8e31045809221ebdca3c0ea1))
* **ci:** resolve expo signing export by project id ([994580d](https://github.com/hashpass-tech/hashpass.tech/commit/994580dc6e3e6f99ba23abe101777d4be163f575))
* **infra:** add mobile release runner stack ([ea42faa](https://github.com/hashpass-tech/hashpass.tech/commit/ea42faa998d86e2f63f448b310cf0c0e982a5e6f))
* **infra:** harden mobile release workflow ([951fc74](https://github.com/hashpass-tech/hashpass.tech/commit/951fc7499122be22a88ec9ab912f761fdf3269a9))
* **mobile:** add self-hosted fastlane release path ([9141ef4](https://github.com/hashpass-tech/hashpass.tech/commit/9141ef4516bd94219e31dc9e417712fc81622dcc))
* **mobile:** default Android releases to fastlane ([3e222ff](https://github.com/hashpass-tech/hashpass.tech/commit/3e222ff2a60dde653aca8158838e04e752809f02))





## [1.8.0] - 2026-06-15

### Released
- Android startup crash fix and favicon refresh

### Technical Details
- Version: 1.8.0
- Release Type: stable
- Build Number: 202606151947
- Release Date: 2026-06-15T19:47:19.733Z


## [1.8.4] - 2026-06-16

### Released
- Harden Android startup hostname access and ship repository license/trademark docs

### Technical Details
- Version: 1.8.4
- Release Type: stable
- Build Number: 202606160417
- Release Date: 2026-06-16T04:17:46.643Z


## [1.8.3] - 2026-06-16

### Released
- Add startup version stamp, surface the React loading screen earlier, and fall back to injected commit metadata on mobile startup

### Technical Details
- Version: 1.8.3
- Release Type: stable
- Build Number: 202606160300
- Release Date: 2026-06-16T03:00:14.036Z


## [1.8.2] - 2026-06-16

### Released
- Fix mobile web black screen, update favicon URLs, and force Zustand middleware onto CJS for web rendering

### Technical Details
- Version: 1.8.2
- Release Type: stable
- Build Number: 202606160040
- Release Date: 2026-06-16T00:40:00.481Z


## [1.8.1] - 2026-06-15

### Released
- README badge and changelog sync guard

### Technical Details
- Version: 1.8.1
- Release Type: stable
- Build Number: 202606152327
- Release Date: 2026-06-15T23:27:34.521Z


## [1.7.9] - 2026-06-10

### Released
- Version 1.7.9 release

### Technical Details
- Version: 1.7.9
- Release Type: stable
- Build Number: 202606100333
- Release Date: 2026-06-10T03:33:22.352Z


## [1.7.7](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.7-dev.4...v1.7.7) (2026-06-10)


### Bug Fixes

* clean node_modules before infra install ([de4fc7e](https://github.com/hashpass-tech/hashpass.tech/commit/de4fc7e7ef82b98a332a5f319999c8733ff8ef14))
* clear node_modules before amplify install ([a0bbff3](https://github.com/hashpass-tech/hashpass.tech/commit/a0bbff3b6f2b77e4c83bfa5e6eec0bb0e5f5f048))
* publish bsl supabase runtime profiles ([9aa9424](https://github.com/hashpass-tech/hashpass.tech/commit/9aa9424b30f518d90ee7a924fddd31da0694dd8c))
* restore amplify postBuild deploy step ([71d291f](https://github.com/hashpass-tech/hashpass.tech/commit/71d291f65c1b08199ec38a41de6ddbed1bc83303))
* use postgres health checks for api status ([501a23c](https://github.com/hashpass-tech/hashpass.tech/commit/501a23c07a9c7eb3840542da6139994f4ddb9fe6))





## [1.7.7](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.7-dev.2...v1.7.7) (2026-06-05)





## [1.7.7](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.7-dev.2...v1.7.7) (2026-06-05)





## [1.7.7](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.6-dev.4...v1.7.7) (2026-06-05)





## [1.7.7](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.6-dev.4...v1.7.7) (2026-06-05)





## [1.7.6](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.6-dev.2...v1.7.6) (2026-05-14)


### Bug Fixes

* sync BSL auth env paths ([02de787](https://github.com/hashpass-tech/hashpass.tech/commit/02de787634941afafefa0d3da9257f66e82d5297))





## [1.7.7] - 2026-05-14

### Beta
- Version 1.7.7 release

### Technical Details
- Version: 1.7.7
- Release Type: beta
- Build Number: 202605140233
- Release Date: 2026-05-14T02:33:37.574Z


## [1.7.6](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.6-dev.2...v1.7.6) (2026-05-14)


### Bug Fixes

* sync BSL auth env paths ([02de787](https://github.com/hashpass-tech/hashpass.tech/commit/02de787634941afafefa0d3da9257f66e82d5297))





## [1.7.6](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.6-dev.1...v1.7.6) (2026-05-13)







## [1.7.5](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.4-dev.3...v1.7.5) (2026-05-11)





## [1.7.6] - 2026-05-12

### Beta
- Generic /api/auth routing and tenant-aware auth flow

### Technical Details
- Version: 1.7.6
- Release Type: beta
- Build Number: 202605120032
- Release Date: 2026-05-12T00:32:52.460Z


## [1.7.4](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.4-dev.3...v1.7.4) (2026-05-11)





## [1.7.4](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.4-dev.2...v1.7.4) (2026-05-11)





## [1.7.4](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.3-dev.2...v1.7.4) (2026-05-11)


### Bug Fixes

* Improve PWA icon resolution with proper require fallback ([8a54c8f](https://github.com/hashpass-tech/hashpass.tech/commit/8a54c8f763a2bad3b0b7f1ef410dd2cd025b25cc))
* Properly resolve PWA icon URIs with correct web fallbacks ([74a3a8e](https://github.com/hashpass-tech/hashpass.tech/commit/74a3a8e70c794a485f97936937e9fabd4c6ea524))


### Features

* Add "don't show again" checkbox to PWA install modal ([4174a2a](https://github.com/hashpass-tech/hashpass.tech/commit/4174a2a1d051b32cb902dd06af822d0c4568bcf8))
* Add "don't show again" checkbox to PWA modal footer and fix icon loading ([934c0cb](https://github.com/hashpass-tech/hashpass.tech/commit/934c0cb017c439b54d92397e59fcb0bfa859971b))



## [1.7.4](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.3...v1.7.4) (2026-05-10)





## [1.7.4](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.3-dev.2...v1.7.4) (2026-05-11)


### Bug Fixes

* Improve PWA icon resolution with proper require fallback ([8a54c8f](https://github.com/hashpass-tech/hashpass.tech/commit/8a54c8f763a2bad3b0b7f1ef410dd2cd025b25cc))
* Properly resolve PWA icon URIs with correct web fallbacks ([74a3a8e](https://github.com/hashpass-tech/hashpass.tech/commit/74a3a8e70c794a485f97936937e9fabd4c6ea524))


### Features

* Add "don't show again" checkbox to PWA install modal ([4174a2a](https://github.com/hashpass-tech/hashpass.tech/commit/4174a2a1d051b32cb902dd06af822d0c4568bcf8))
* Add "don't show again" checkbox to PWA modal footer and fix icon loading ([934c0cb](https://github.com/hashpass-tech/hashpass.tech/commit/934c0cb017c439b54d92397e59fcb0bfa859971b))



## [1.7.4](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.3...v1.7.4) (2026-05-10)





## [1.7.4](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.3...v1.7.4) (2026-05-10)

## [1.7.3-dev.2](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.3-dev.1...v1.7.3-dev.2) (2026-05-11)


### Bug Fixes

* branch-aware prod version and pwa open state ([f1feb09](https://github.com/hashpass-tech/hashpass.tech/commit/f1feb090c48b19858552aa1bdb791961a1dbe624))
* bundle pwa version runtime files ([159f639](https://github.com/hashpass-tech/hashpass.tech/commit/159f639bf1d4f5d8c3304f9b1bc91d5bef869202))


### Features

* make version display branch aware ([db00892](https://github.com/hashpass-tech/hashpass.tech/commit/db0089282c7050754f3e2ada6e43609a921a07d3))

## [1.7.3](https://github.com/hashpass-tech/hashpass.tech/compare/v1.7.2...v1.7.3) (2026-05-10)


### Bug Fixes

* **pwa:** improve native install prompt handling with proper debugging ([b67b57a](https://github.com/hashpass-tech/hashpass.tech/commit/b67b57a9d89d73602aaa510e95543d72aa7c784e))
* **pwa:** properly contain modal with width constraints and prevent overflow ([2156c20](https://github.com/hashpass-tech/hashpass.tech/commit/2156c2086e4e8f4d7e0beb0ab5bf6e13f757ade4))
* **pwa:** remove alert fallback and show install modal instead ([1455422](https://github.com/hashpass-tech/hashpass.tech/commit/1455422375ea92536bbe067af7c7d7f850d5eebb))
* **pwa:** remove white background and add proper mobile variants ([7c40406](https://github.com/hashpass-tech/hashpass.tech/commit/7c4040612ff4c4ac1859b7543659761c85fdf37d))


### Features

* **pwa:** redesign mobile modal as bottom sheet for better UX ([dcd09da](https://github.com/hashpass-tech/hashpass.tech/commit/dcd09dadb4234df052fc5beb6dedc39a6d0f7bd1))





# Changelog

## [1.7.2] - 2026-05-10

### Beta
- Version 1.7.2 release

### Technical Details
- Version: 1.7.2
- Release Type: beta
- Build Number: 202605100823
- Release Date: 2026-05-10T08:23:34.749Z


## [1.7.1] - 2026-05-10

### Released
- Version 1.7.1 release

### Technical Details
- Version: 1.7.1
- Release Type: stable
- Build Number: 202605100720
- Release Date: 2026-05-10T07:20:24.278Z


## [1.7.0] - 2026-05-10

### Released
- Version 1.7.0 release

### Technical Details
- Version: 1.7.0
- Release Type: stable
- Build Number: 202605100708
- Release Date: 2026-05-10T07:08:04.743Z


## [1.6.135] - 2026-05-10

### Released
- Version 1.6.135 release

### Technical Details
- Version: 1.6.135
- Release Type: stable
- Build Number: 202605100702
- Release Date: 2026-05-10T07:02:25.047Z


## [1.6.134] - 2026-05-09

### Released
- Version 1.6.134 release

### Technical Details
- Version: 1.6.134
- Release Type: stable
- Build Number: 202605091949
- Release Date: 2026-05-09T19:49:12.746Z


## [1.6.133] - 2026-05-09

### Released
- Version 1.6.133 release

### Technical Details
- Version: 1.6.133
- Release Type: stable
- Build Number: 202605091909
- Release Date: 2026-05-09T19:09:20.324Z


## [1.6.132] - 2026-05-09

### Released
- Version 1.6.132 release

### Technical Details
- Version: 1.6.132
- Release Type: stable
- Build Number: 202605091717
- Release Date: 2026-05-09T17:17:34.560Z


## [1.6.131] - 2026-05-09

### Released
- Version 1.6.131 release

### Technical Details
- Version: 1.6.131
- Release Type: stable
- Build Number: 202605091631
- Release Date: 2026-05-09T16:31:46.309Z


## [1.6.130] - 2026-05-08

### Released
- Version 1.6.130 release

### Technical Details
- Version: 1.6.130
- Release Type: stable
- Build Number: 202605082041
- Release Date: 2026-05-08T20:41:04.625Z


## [1.6.129] - 2026-05-08

### Released
- Version 1.6.129 release

### Technical Details
- Version: 1.6.129
- Release Type: stable
- Build Number: 202605081554
- Release Date: 2026-05-08T15:54:33.840Z


## [1.6.128] - 2026-05-08

### Released
- Version 1.6.128 release

### Technical Details
- Version: 1.6.128
- Release Type: stable
- Build Number: 202605081547
- Release Date: 2026-05-08T15:47:42.564Z


## [1.6.127] - 2026-02-23

### Beta
- Version 1.6.127 release

### Technical Details
- Version: 1.6.127
- Release Type: beta
- Build Number: 202602230129
- Release Date: 2026-02-23T01:29:51.022Z


## [1.6.126] - 2026-02-23

### Beta
- Version 1.6.126 release

### Technical Details
- Version: 1.6.126
- Release Type: beta
- Build Number: 202602230047
- Release Date: 2026-02-23T00:47:46.998Z


## [1.6.125] - 2026-02-23

### Beta
- Landing UI polish: footer animated gradient, feature cards dark-mode/CTA consistency, and hover behavior fixes

### Technical Details
- Version: 1.6.125
- Release Type: beta
- Build Number: 202602230002
- Release Date: 2026-02-23T00:02:50.476Z


## [1.6.124] - 2026-02-22

### Beta
- Version 1.6.124 release

### Technical Details
- Version: 1.6.124
- Release Type: beta
- Build Number: 202602222150
- Release Date: 2026-02-22T21:50:09.491Z


## [1.6.123] - 2026-02-22

### Beta
- Version 1.6.123 release

### Technical Details
- Version: 1.6.123
- Release Type: beta
- Build Number: 202602222148
- Release Date: 2026-02-22T21:48:41.776Z


## [1.6.122] - 2026-02-22

### Beta
- Version 1.6.122 release

### Technical Details
- Version: 1.6.122
- Release Type: beta
- Build Number: 202602222107
- Release Date: 2026-02-22T21:07:01.269Z


## [1.6.121] - 2026-02-22

### Beta
- Version 1.6.121 release

### Technical Details
- Version: 1.6.121
- Release Type: beta
- Build Number: 202602222101
- Release Date: 2026-02-22T21:01:31.181Z


## [1.6.120] - 2026-02-22

### Beta
- Version 1.6.120 release

### Technical Details
- Version: 1.6.120
- Release Type: beta
- Build Number: 202602222045
- Release Date: 2026-02-22T20:45:09.201Z


## [1.6.119] - 2026-02-22

### Beta
- Version 1.6.119 release

### Technical Details
- Version: 1.6.119
- Release Type: beta
- Build Number: 202602222023
- Release Date: 2026-02-22T20:23:52.849Z


## [1.6.118] - 2026-02-22

### Beta
- Version 1.6.118 release

### Technical Details
- Version: 1.6.118
- Release Type: beta
- Build Number: 202602221954
- Release Date: 2026-02-22T19:54:49.622Z


## [1.6.117] - 2026-02-22

### Beta
- Version 1.6.117 release

### Technical Details
- Version: 1.6.117
- Release Type: beta
- Build Number: 202602220533
- Release Date: 2026-02-22T05:33:39.753Z


## [1.6.116] - 2026-02-22

### Beta
- Version 1.6.116 release

### Technical Details
- Version: 1.6.116
- Release Type: beta
- Build Number: 202602220434
- Release Date: 2026-02-22T04:34:07.394Z


## [1.6.115] - 2026-02-22

### Beta
- Version 1.6.115 release

### Technical Details
- Version: 1.6.115
- Release Type: beta
- Build Number: 202602220345
- Release Date: 2026-02-22T03:45:15.094Z


## [1.6.114] - 2026-02-19

### Beta
- Version 1.6.114 release

### Technical Details
- Version: 1.6.114
- Release Type: beta
- Build Number: 202602190745
- Release Date: 2026-02-19T07:45:00.000Z


## [1.6.113] - 2025-11-26

### Beta
- Version 1.6.113 release

### Technical Details
- Version: 1.6.113
- Release Type: beta
- Build Number: 202511261143
- Release Date: 2025-11-26T11:43:42.099Z


## [1.6.112] - 2025-11-26

### Beta
- Version 1.6.112 release

### Technical Details
- Version: 1.6.112
- Release Type: beta
- Build Number: 202511261115
- Release Date: 2025-11-26T11:15:20.483Z


## [1.6.111] - 2025-11-26

### Beta
- Version 1.6.111 release

### Technical Details
- Version: 1.6.111
- Release Type: beta
- Build Number: 202511261059
- Release Date: 2025-11-26T10:59:18.691Z


## [1.6.110] - 2025-11-26

### Beta
- Version 1.6.110 release

### Technical Details
- Version: 1.6.110
- Release Type: beta
- Build Number: 202511261035
- Release Date: 2025-11-26T10:35:34.255Z


## [1.6.109] - 2025-11-26

### Beta
- Version 1.6.109 release

### Technical Details
- Version: 1.6.109
- Release Type: beta
- Build Number: 202511260947
- Release Date: 2025-11-26T09:47:04.457Z


## [1.6.108] - 2025-11-26

### Beta
- Version 1.6.108 release

### Technical Details
- Version: 1.6.108
- Release Type: beta
- Build Number: 202511260943
- Release Date: 2025-11-26T09:43:48.843Z


## [1.6.107] - 2025-11-26

### Beta
- Version 1.6.107 release

### Technical Details
- Version: 1.6.107
- Release Type: beta
- Build Number: 202511260928
- Release Date: 2025-11-26T09:28:30.352Z


## [1.6.106] - 2025-11-17

### Beta
- Version 1.6.106 release

### Technical Details
- Version: 1.6.106
- Release Type: beta
- Build Number: 202511171850
- Release Date: 2025-11-17T18:50:17.093Z


## [1.6.105] - 2025-11-17

### Beta
- Version 1.6.105 release

### Technical Details
- Version: 1.6.105
- Release Type: beta
- Build Number: 202511171753
- Release Date: 2025-11-17T17:53:35.794Z


## [1.6.104] - 2025-11-17

### Beta
- Version 1.6.104 release

### Technical Details
- Version: 1.6.104
- Release Type: beta
- Build Number: 202511171734
- Release Date: 2025-11-17T17:34:36.256Z


## [1.6.103] - 2025-11-17

### Beta
- Version 1.6.103 release

### Technical Details
- Version: 1.6.103
- Release Type: beta
- Build Number: 202511170148
- Release Date: 2025-11-17T01:48:11.083Z


## [1.6.102] - 2025-11-16

### Beta
- Fixed

### Technical Details
- Version: 1.6.102
- Release Type: beta
- Build Number: 202511161830
- Release Date: 2025-11-16T18:30:16.259Z


## [1.6.101] - 2025-11-15

### Beta
- Fixed

### Technical Details
- Version: 1.6.101
- Release Type: beta
- Build Number: 202511152100
- Release Date: 2025-11-15T21:00:04.074Z


## [1.6.100] - 2025-11-15

### Beta
- Fixed

### Technical Details
- Version: 1.6.100
- Release Type: beta
- Build Number: 202511152034
- Release Date: 2025-11-15T20:34:45.700Z


## [1.6.99] - 2025-11-15

### Beta
- Integrated

### Technical Details
- Version: 1.6.99
- Release Type: beta
- Build Number: 202511152006
- Release Date: 2025-11-15T20:06:21.263Z


## [1.6.98] - 2025-11-15

### Beta
- Event

### Technical Details
- Version: 1.6.98
- Release Type: beta
- Build Number: 202511151921
- Release Date: 2025-11-15T19:21:46.027Z


## [1.6.97] - 2025-11-14

### Beta
- Version 1.6.97 release

### Technical Details
- Version: 1.6.97
- Release Type: beta
- Build Number: 202511141248
- Release Date: 2025-11-14T12:48:12.425Z


## [1.6.96] - 2025-11-14

### Beta
- Version 1.6.96 release

### Technical Details
- Version: 1.6.96
- Release Type: beta
- Build Number: 202511141246
- Release Date: 2025-11-14T12:46:00.659Z


## [1.6.95] - 2025-11-14

### Beta
- Version 1.6.95 release

### Technical Details
- Version: 1.6.95
- Release Type: beta
- Build Number: 202511141225
- Release Date: 2025-11-14T12:25:40.248Z


## [1.6.94] - 2025-11-14

### Beta
- Version 1.6.94 release

### Technical Details
- Version: 1.6.94
- Release Type: beta
- Build Number: 202511141207
- Release Date: 2025-11-14T12:07:45.052Z


## [1.6.93] - 2025-11-14

### Beta
- Version 1.6.93 release

### Technical Details
- Version: 1.6.93
- Release Type: beta
- Build Number: 202511141147
- Release Date: 2025-11-14T11:47:39.426Z


## [1.6.90] - 2025-11-14

### Beta
- Version 1.6.90 release

### Technical Details
- Version: 1.6.90
- Release Type: beta
- Build Number: 202511141000
- Release Date: 2025-11-14T10:00:19.989Z


## [1.6.88] - 2025-11-14

### Beta
- Version 1.6.88 release

### Technical Details
- Version: 1.6.88
- Release Type: beta
- Build Number: 202511140839
- Release Date: 2025-11-14T08:39:11.714Z


## [1.6.87] - 2025-11-14

### Beta
- Version 1.6.87 release

### Technical Details
- Version: 1.6.87
- Release Type: beta
- Build Number: 202511140756
- Release Date: 2025-11-14T07:56:52.306Z


## [1.6.86] - 2025-11-14

### Beta
- Version 1.6.86 release

### Technical Details
- Version: 1.6.86
- Release Type: beta
- Build Number: 202511140650
- Release Date: 2025-11-14T06:50:29.389Z


## [1.6.85] - 2025-11-14

### Beta
- Version 1.6.85 release

### Technical Details
- Version: 1.6.85
- Release Type: beta
- Build Number: 202511140626
- Release Date: 2025-11-14T06:26:03.486Z


## [1.6.84] - 2025-11-14

### Beta
- Version 1.6.84 release

### Technical Details
- Version: 1.6.84
- Release Type: beta
- Build Number: 202511140509
- Release Date: 2025-11-14T05:09:12.089Z


## [1.6.83] - 2025-11-14

### Beta
- Version 1.6.83 release

### Technical Details
- Version: 1.6.83
- Release Type: beta
- Build Number: 202511140507
- Release Date: 2025-11-14T05:07:12.887Z


## [1.6.81] - 2025-11-14

### Beta
- Updated

### Technical Details
- Version: 1.6.81
- Release Type: beta
- Build Number: 202511140404
- Release Date: 2025-11-14T04:04:29.586Z


## [1.6.80] - 2025-11-14

### Beta
- Updated

### Technical Details
- Version: 1.6.80
- Release Type: beta
- Build Number: 202511140402
- Release Date: 2025-11-14T04:02:00.095Z


## [1.6.79] - 2025-11-14

### Beta
- Version 1.6.79 release

### Technical Details
- Version: 1.6.79
- Release Type: beta
- Build Number: 202511140142
- Release Date: 2025-11-14T01:42:25.560Z


## [1.6.78] - 2025-11-13

### Beta
- Version 1.6.78 release

### Technical Details
- Version: 1.6.78
- Release Type: beta
- Build Number: 202511132154
- Release Date: 2025-11-13T21:54:30.613Z


## [1.6.77] - 2025-11-13

### Beta
- Version 1.6.77 release

### Technical Details
- Version: 1.6.77
- Release Type: beta
- Build Number: 202511132133
- Release Date: 2025-11-13T21:33:56.544Z


## [1.6.76] - 2025-11-13

### Beta
- Version 1.6.76 release

### Technical Details
- Version: 1.6.76
- Release Type: beta
- Build Number: 202511132114
- Release Date: 2025-11-13T21:14:50.752Z


## [1.6.73] - 2025-11-13

### Beta
- Version 1.6.73 release

### Technical Details
- Version: 1.6.73
- Release Type: beta
- Build Number: 202511131938
- Release Date: 2025-11-13T19:38:32.505Z


## [1.6.72] - 2025-11-13

### Beta
- Version 1.6.72 release

### Technical Details
- Version: 1.6.72
- Release Type: beta
- Build Number: 202511131925
- Release Date: 2025-11-13T19:25:27.251Z


## [1.6.71] - 2025-11-13

### Beta
- Version 1.6.71 release

### Technical Details
- Version: 1.6.71
- Release Type: beta
- Build Number: 202511131845
- Release Date: 2025-11-13T18:45:57.690Z


## [1.6.70] - 2025-11-13

### Beta
- Version 1.6.70 release

### Technical Details
- Version: 1.6.70
- Release Type: beta
- Build Number: 202511131825
- Release Date: 2025-11-13T18:25:55.968Z


## [1.6.69] - 2025-11-13

### Beta
- Version 1.6.69 release

### Technical Details
- Version: 1.6.69
- Release Type: beta
- Build Number: 202511131746
- Release Date: 2025-11-13T17:46:06.956Z


## [1.6.68] - 2025-11-13

### Beta
- Version 1.6.68 release

### Technical Details
- Version: 1.6.68
- Release Type: beta
- Build Number: 202511131739
- Release Date: 2025-11-13T17:39:53.108Z


## [1.6.67] - 2025-11-13

### Beta
- Version 1.6.67 release

### Technical Details
- Version: 1.6.67
- Release Type: beta
- Build Number: 202511131712
- Release Date: 2025-11-13T17:12:26.817Z


## [1.6.65] - 2025-11-13

### Beta
- Version 1.6.65 release

### Technical Details
- Version: 1.6.65
- Release Type: beta
- Build Number: 202511131611
- Release Date: 2025-11-13T16:11:07.148Z


## [1.6.64] - 2025-11-13

### Beta
- Version 1.6.64 release

### Technical Details
- Version: 1.6.64
- Release Type: beta
- Build Number: 202511131557
- Release Date: 2025-11-13T15:57:34.803Z


## [1.6.57] - 2025-11-12

### Beta
- Version 1.6.57 release

### Technical Details
- Version: 1.6.57
- Release Type: beta
- Build Number: 202511122205
- Release Date: 2025-11-12T22:05:08.309Z


## [1.6.56] - 2025-11-12

### Beta
- Version 1.6.56 release

### Technical Details
- Version: 1.6.56
- Release Type: beta
- Build Number: 202511122157
- Release Date: 2025-11-12T21:57:13.367Z


## [1.6.55] - 2025-11-12

### Beta
- Version 1.6.55 release

### Technical Details
- Version: 1.6.55
- Release Type: beta
- Build Number: 202511122142
- Release Date: 2025-11-12T21:42:55.583Z


## [1.6.54] - 2025-11-12

### Beta
- Version 1.6.54 release

### Technical Details
- Version: 1.6.54
- Release Type: beta
- Build Number: 202511122138
- Release Date: 2025-11-12T21:38:43.163Z


## [1.6.53] - 2025-11-12

### Beta
- Version 1.6.53 release

### Technical Details
- Version: 1.6.53
- Release Type: beta
- Build Number: 202511122104
- Release Date: 2025-11-12T21:04:40.518Z


## [1.6.52] - 2025-11-12

### Beta
- Version 1.6.52 release

### Technical Details
- Version: 1.6.52
- Release Type: beta
- Build Number: 202511122042
- Release Date: 2025-11-12T20:42:13.512Z


## [1.6.51] - 2025-11-12

### Beta
- Version 1.6.51 release

### Technical Details
- Version: 1.6.51
- Release Type: beta
- Build Number: 202511122033
- Release Date: 2025-11-12T20:33:43.475Z


## [1.6.50] - 2025-11-12

### Bugfixes
- Fixed OTP verification redirect issue on production
- Added session verification before navigation after OTP verification
- Improved redirect timing to ensure session is fully established
- Added proper loading state management during OTP verification

### Technical Details
- Version: 1.6.50
- Release Type: beta
- Build Number: 202511121501
- Release Date: 2025-11-12T15:01:00.000Z

## [1.6.49] - 2025-11-12

### Beta
- Version 1.6.49 release

### Technical Details
- Version: 1.6.49
- Release Type: beta
- Build Number: 202511121924
- Release Date: 2025-11-12T19:24:31.799Z


## [1.6.48] - 2025-11-12

### Beta
- Version 1.6.48 release

### Technical Details
- Version: 1.6.48
- Release Type: beta
- Build Number: 202511121902
- Release Date: 2025-11-12T19:02:41.629Z


## [1.6.47] - 2025-11-12

### Beta
- Version 1.6.47 release

### Technical Details
- Version: 1.6.47
- Release Type: beta
- Build Number: 202511121745
- Release Date: 2025-11-12T17:45:30.861Z


## [1.6.46] - 2025-11-12

### Beta
- Version 1.6.46 release

### Technical Details
- Version: 1.6.46
- Release Type: beta
- Build Number: 202511121704
- Release Date: 2025-11-12T17:04:03.598Z


## [1.6.45] - 2025-11-12

### Beta
- Version 1.6.45 release

### Technical Details
- Version: 1.6.45
- Release Type: beta
- Build Number: 202511121456
- Release Date: 2025-11-12T14:56:02.653Z


## [1.6.44] - 2025-11-12

### Beta
- Version 1.6.44 release

### Technical Details
- Version: 1.6.44
- Release Type: beta
- Build Number: 202511121434
- Release Date: 2025-11-12T14:34:27.425Z


## [1.6.43] - 2025-11-12

### Beta
- Version 1.6.43 release

### Technical Details
- Version: 1.6.43
- Release Type: beta
- Build Number: 202511121339
- Release Date: 2025-11-12T13:39:50.053Z


## [1.6.42] - 2025-11-12

### Beta
- Version 1.6.42 release

### Technical Details
- Version: 1.6.42
- Release Type: beta
- Build Number: 202511121336
- Release Date: 2025-11-12T13:36:52.525Z


## [1.6.41] - 2025-11-12

### Beta
- Version 1.6.41 release

### Technical Details
- Version: 1.6.41
- Release Type: beta
- Build Number: 202511121314
- Release Date: 2025-11-12T13:14:18.837Z


## [1.6.40] - 2025-11-12

### Beta
- Version 1.6.40 release

### Technical Details
- Version: 1.6.40
- Release Type: beta
- Build Number: 202511121310
- Release Date: 2025-11-12T13:10:44.821Z


## [1.6.39] - 2025-11-12

### Beta
- Version 1.6.39 release

### Technical Details
- Version: 1.6.39
- Release Type: beta
- Build Number: 202511121245
- Release Date: 2025-11-12T12:45:13.527Z


## [1.6.38] - 2025-11-12

### Beta
- Version 1.6.38 release

### Technical Details
- Version: 1.6.38
- Release Type: beta
- Build Number: 202511121240
- Release Date: 2025-11-12T12:40:43.966Z


## [1.6.37] - 2025-11-12

### Beta
- Version 1.6.37 release

### Technical Details
- Version: 1.6.37
- Release Type: beta
- Build Number: 202511121223
- Release Date: 2025-11-12T12:23:39.500Z


## [1.6.36] - 2025-11-12

### Beta
- Version 1.6.36 release

### Technical Details
- Version: 1.6.36
- Release Type: beta
- Build Number: 202511120906
- Release Date: 2025-11-12T09:06:27.043Z


## [1.6.35] - 2025-11-12

### Beta
- Version 1.6.35 release

### Technical Details
- Version: 1.6.35
- Release Type: beta
- Build Number: 202511120857
- Release Date: 2025-11-12T08:57:15.132Z


## [1.6.34] - 2025-11-12

### Beta
- Version 1.6.34 release

### Technical Details
- Version: 1.6.34
- Release Type: beta
- Build Number: 202511120834
- Release Date: 2025-11-12T08:34:15.759Z


## [1.6.33] - 2025-11-12

### Beta
- Version 1.6.33 release

### Technical Details
- Version: 1.6.33
- Release Type: beta
- Build Number: 202511120823
- Release Date: 2025-11-12T08:23:21.747Z


## [1.6.32] - 2025-11-12

### Beta
- Version 1.6.32 release

### Technical Details
- Version: 1.6.32
- Release Type: beta
- Build Number: 202511120758
- Release Date: 2025-11-12T07:58:13.873Z


## [1.6.31] - 2025-11-12

### Beta
- Version 1.6.31 release

### Technical Details
- Version: 1.6.31
- Release Type: beta
- Build Number: 202511120733
- Release Date: 2025-11-12T07:33:55.096Z


## [1.6.30] - 2025-11-12

### Beta
- Version 1.6.30 release

### Technical Details
- Version: 1.6.30
- Release Type: beta
- Build Number: 202511120648
- Release Date: 2025-11-12T06:48:40.510Z


## [1.6.29] - 2025-11-12

### Beta
- Version 1.6.29 release

### Technical Details
- Version: 1.6.29
- Release Type: beta
- Build Number: 202511120601
- Release Date: 2025-11-12T06:01:48.622Z


## [1.6.28] - 2025-11-12

### Beta
- Version 1.6.28 release

### Technical Details
- Version: 1.6.28
- Release Type: beta
- Build Number: 202511120547
- Release Date: 2025-11-12T05:47:58.756Z


## [1.6.27] - 2025-11-12

### Beta
- Version 1.6.27 release

### Technical Details
- Version: 1.6.27
- Release Type: beta
- Build Number: 202511120508
- Release Date: 2025-11-12T05:08:14.765Z


## [1.6.26] - 2025-11-12

### Beta
- Version 1.6.26 release

### Technical Details
- Version: 1.6.26
- Release Type: beta
- Build Number: 202511120452
- Release Date: 2025-11-12T04:52:42.788Z


## [1.6.25] - 2025-11-12

### Beta
- Version 1.6.25 release

### Technical Details
- Version: 1.6.25
- Release Type: beta
- Build Number: 202511120431
- Release Date: 2025-11-12T04:31:02.148Z


## [1.6.24] - 2025-11-12

### Beta
- Version 1.6.24 release

### Technical Details
- Version: 1.6.24
- Release Type: beta
- Build Number: 202511120415
- Release Date: 2025-11-12T04:15:41.199Z


## [1.6.23] - 2025-11-12

### Beta
- Version 1.6.23 release

### Technical Details
- Version: 1.6.23
- Release Type: beta
- Build Number: 202511120313
- Release Date: 2025-11-12T03:13:03.444Z


## [1.6.22] - 2025-11-12

### Beta
- Version 1.6.22 release

### Technical Details
- Version: 1.6.22
- Release Type: beta
- Build Number: 202511120256
- Release Date: 2025-11-12T02:56:04.796Z


## [1.6.21] - 2025-11-12

### Beta
- Version 1.6.21 release

### Technical Details
- Version: 1.6.21
- Release Type: beta
- Build Number: 202511120045
- Release Date: 2025-11-12T00:45:07.173Z


## [1.6.20] - 2025-11-12

### Beta
- Version 1.6.20 release

### Technical Details
- Version: 1.6.20
- Release Type: beta
- Build Number: 202511120030
- Release Date: 2025-11-12T00:30:13.071Z


## [1.6.19] - 2025-11-11

### Beta
- Version 1.6.19 release

### Technical Details
- Version: 1.6.19
- Release Type: beta
- Build Number: 202511112015
- Release Date: 2025-11-11T20:15:18.971Z


## [1.6.18] - 2025-11-11

### Beta
- Version 1.6.18 release

### Technical Details
- Version: 1.6.18
- Release Type: beta
- Build Number: 202511111958
- Release Date: 2025-11-11T19:58:03.659Z


## [1.6.17] - 2025-11-11

### Beta
- Version 1.6.17 release

### Technical Details
- Version: 1.6.17
- Release Type: beta
- Build Number: 202511111952
- Release Date: 2025-11-11T19:52:36.855Z


## [1.6.16] - 2025-11-11

### Beta
- Version 1.6.16 release

### Technical Details
- Version: 1.6.16
- Release Type: beta
- Build Number: 202511111952
- Release Date: 2025-11-11T19:52:03.535Z


## [1.6.14] - 2025-11-11

### Beta
- Version 1.6.14 release

### Technical Details
- Version: 1.6.14
- Release Type: beta
- Build Number: 202511110654
- Release Date: 2025-11-11T06:54:21.289Z


## [1.6.13] - 2025-11-11

### Beta
- Version 1.6.13 release

### Technical Details
- Version: 1.6.13
- Release Type: beta
- Build Number: 202511110640
- Release Date: 2025-11-11T06:40:58.810Z


## [1.6.12] - 2025-11-11

### Beta
- Version 1.6.12 release

### Technical Details
- Version: 1.6.12
- Release Type: beta
- Build Number: 202511110614
- Release Date: 2025-11-11T06:14:55.983Z


## [1.6.11] - 2025-11-10

### Beta
- Version 1.6.11 release

### Technical Details
- Version: 1.6.11
- Release Type: beta
- Build Number: 202511102042
- Release Date: 2025-11-10T20:42:38.250Z


## [1.6.10] - 2025-11-10

### Beta
- Version 1.6.10 release

### Technical Details
- Version: 1.6.10
- Release Type: beta
- Build Number: 202511101904
- Release Date: 2025-11-10T19:04:53.636Z


## [1.6.9] - 2025-11-10

### Beta
- Version 1.6.9 release

### Technical Details
- Version: 1.6.9
- Release Type: beta
- Build Number: 202511101015
- Release Date: 2025-11-10T10:15:55.719Z


## [1.6.8] - 2025-11-10

### Beta
- Version 1.6.8 release

### Technical Details
- Version: 1.6.8
- Release Type: beta
- Build Number: 202511100828
- Release Date: 2025-11-10T08:28:03.141Z


## [1.6.7] - 2025-11-09

### Beta
- Storybook

### Technical Details
- Version: 1.6.7
- Release Type: beta
- Build Number: 202511092344
- Release Date: 2025-11-09T23:44:28.244Z


## [1.6.6] - 2025-11-09

### Beta
- Version 1.6.6 release

### Technical Details
- Version: 1.6.6
- Release Type: beta
- Build Number: 202511092132
- Release Date: 2025-11-09T21:32:54.216Z


## [1.6.5] - 2025-11-08

### Beta
- Version 1.6.5 release

### Technical Details
- Version: 1.6.5
- Release Type: beta
- Build Number: 202511081641
- Release Date: 2025-11-08T16:41:38.147Z


## [1.6.4] - 2025-11-08

### Beta
- Version 1.6.4 release

### Technical Details
- Version: 1.6.4
- Release Type: beta
- Build Number: 202511080702
- Release Date: 2025-11-08T07:02:12.540Z


## [1.6.3] - 2025-11-07

### Beta
- Version 1.6.3 release

### Technical Details
- Version: 1.6.3
- Release Type: beta
- Build Number: 202511072207
- Release Date: 2025-11-07T22:07:16.807Z


## [1.6.2] - 2025-11-07

### Beta
- Version 1.6.2 release

### Technical Details
- Version: 1.6.2
- Release Type: beta
- Build Number: 202511072038
- Release Date: 2025-11-07T20:38:06.545Z


## [1.6.1] - 2025-11-07

### Beta
- Version 1.6.1 release

### Technical Details
- Version: 1.6.1
- Release Type: beta
- Build Number: 202511072036
- Release Date: 2025-11-07T20:36:38.094Z


## [1.6.0] - 2025-11-07

### Beta
- Version 1.6.0 release

### Technical Details
- Version: 1.6.0
- Release Type: beta
- Build Number: 202511070811
- Release Date: 2025-11-07T08:11:06.315Z


## [1.5.16] - 2025-11-07

### Beta
- Added email provider detection with clickable links in toasts, fixed pass creation for deleted users, improved delete account flow with OTP verification, fixed cancel meeting request function, and updated meeting request labels in speaker view

### Technical Details
- Version: 1.5.16
- Release Type: beta
- Build Number: 202511070644
- Release Date: 2025-11-07T06:44:23.421Z


## [1.5.15] - 2025-11-07

### Beta
- Fixed blocked users loading issue, improved dark mode contrast, added mute functionality, and fixed duplicate navigation bar

### Technical Details
- Version: 1.5.15
- Release Type: beta
- Build Number: 202511070329
- Release Date: 2025-11-07T03:29:04.951Z


## [1.5.14] - 2025-11-07

### Beta
- Removed tutorial buttons from explore and networking screens, tutorials now auto-start automatically

### Technical Details
- Version: 1.5.14
- Release Type: beta
- Build Number: 202511070301
- Release Date: 2025-11-07T03:01:41.537Z


## [1.5.13] - 2025-11-07

### Beta
- Improved toast styling to match theme colors and enhance text contrast

### Technical Details
- Version: 1.5.13
- Release Type: beta
- Build Number: 202511070248
- Release Date: 2025-11-07T02:48:28.693Z


## [1.5.12] - 2025-11-07

### Beta
- Fixed

### Technical Details
- Version: 1.5.12
- Release Type: beta
- Build Number: 202511070059
- Release Date: 2025-11-07T00:59:46.094Z


## [1.5.11] - 2025-11-06

### Beta
- Version 1.5.11 release

### Technical Details
- Version: 1.5.11
- Release Type: beta
- Build Number: 202511062244
- Release Date: 2025-11-06T22:44:45.830Z


## [1.5.9] - 2025-11-06

### Beta
- Version 1.5.9 release

### Technical Details
- Version: 1.5.9
- Release Type: beta
- Build Number: 202511062041
- Release Date: 2025-11-06T20:41:07.484Z


## [1.5.8] - 2025-11-06

### Beta
- Version 1.5.8 release

### Technical Details
- Version: 1.5.8
- Release Type: beta
- Build Number: 202511061859
- Release Date: 2025-11-06T18:59:33.008Z


## [1.5.7] - 2025-11-06

### Beta
- Version 1.5.7 release

### Technical Details
- Version: 1.5.7
- Release Type: beta
- Build Number: 202511061751
- Release Date: 2025-11-06T17:51:10.300Z


## [1.5.6] - 2025-11-05

### Beta
- Version 1.5.6 release

### Technical Details
- Version: 1.5.6
- Release Type: beta
- Build Number: 202511052256
- Release Date: 2025-11-05T22:56:37.501Z


## [1.5.5] - 2025-11-05

### Beta
- Version 1.5.5 release

### Technical Details
- Version: 1.5.5
- Release Type: beta
- Build Number: 202511052229
- Release Date: 2025-11-05T22:29:09.517Z


## [1.5.4] - 2025-11-05

### Beta
- Version 1.5.4 release

### Technical Details
- Version: 1.5.4
- Release Type: beta
- Build Number: 202511050332
- Release Date: 2025-11-05T03:32:56.954Z


## [1.5.3] - 2025-11-05

### Beta
- Version 1.5.3 release

### Technical Details
- Version: 1.5.3
- Release Type: beta
- Build Number: 202511050324
- Release Date: 2025-11-05T03:24:58.425Z


## [1.5.2] - 2025-11-05

### Beta
- Version 1.5.2 release

### Technical Details
- Version: 1.5.2
- Release Type: beta
- Build Number: 202511050316
- Release Date: 2025-11-05T03:16:33.267Z


## [1.5.1] - 2025-11-05

### Beta
- Version 1.5.1 release

### Technical Details
- Version: 1.5.1
- Release Type: beta
- Build Number: 202511050304
- Release Date: 2025-11-05T03:04:50.194Z


## [1.5.0] - 2025-11-05

### Beta
- Version 1.5.0 release

### Technical Details
- Version: 1.5.0
- Release Type: beta
- Build Number: 202511050249
- Release Date: 2025-11-05T02:49:38.778Z


## [1.4.9] - 2025-11-04

### Beta
- Version 1.4.9 release - Improved language switching experience

### Features
- Improved language switching with smooth updates without remounting
- Enhanced I18nProvider to handle locale changes reactively
- Added useLingui hook to explore component for proper translation updates

### Bugfixes
- Fixed language switching not updating explorer section immediately
- Fixed locale changes requiring page reload to see translations
- Improved translation reactivity without component remounting

### Technical Details
- Version: 1.4.9
- Release Type: beta
- Build Number: 202511041603
- Release Date: 2025-11-04T16:03:00.000Z

## [1.4.8] - 2025-11-04

### Beta
- Version 1.4.8 release

### Technical Details
- Version: 1.4.8
- Release Type: beta
- Build Number: 202511040915
- Release Date: 2025-11-04T09:15:52.952Z


## [1.4.7] - 2025-11-03

### Beta
- Version 1.4.7 release

### Technical Details
- Version: 1.4.7
- Release Type: beta
- Build Number: 202511030135
- Release Date: 2025-11-03T01:35:53.797Z


## [1.4.6] - 2025-11-02

### Beta
- Version 1.4.6 release

### Technical Details
- Version: 1.4.6
- Release Type: beta
- Build Number: 202511022340
- Release Date: 2025-11-02T23:40:07.824Z


## [1.4.4] - 2025-11-02

### Beta
- Version 1.4.4 release

### Technical Details
- Version: 1.4.4
- Release Type: beta
- Build Number: 202511020451
- Release Date: 2025-11-02T04:51:03.247Z


## [1.4.3] - 2025-11-02

### Beta
- Version 1.4.3 release

### Technical Details
- Version: 1.4.3
- Release Type: beta
- Build Number: 202511020310
- Release Date: 2025-11-02T03:10:41.892Z


## [1.4.2] - 2025-11-01

### Beta
- Version 1.4.2 release - UI improvements and bug fixes

### Features
- HashPass logo clickable with zoom animation - navigates to home page
- Mouse wheel scroll support for Quick Access section on explore page
- Snap-to-interval scrolling for Quick Access cards matching networking center behavior

### Bugfixes
- Fixed admin status check error (PGRST116) - multiple rows returned issue
- Fixed QR code authentication error - wait for auth to finish loading
- Fixed arrow button scrolling on small viewports in Quick Access section
- Fixed HashPass logo card background to not be affected by sidebar animation

### Technical Details
- Version: 1.4.2
- Release Type: beta
- Build Number: 202511012207
- Release Date: 2025-11-01T22:07:00.000Z


## [1.4.1] - 2025-11-02

### Beta
- Version 1.4.1 release

### Technical Details
- Version: 1.4.1
- Release Type: beta
- Build Number: 202511020246
- Release Date: 2025-11-02T02:46:49.394Z


## [1.4.0] - 2025-11-02

### Released
- Polished profile view with avatar update functionality, removed sign out button and version display

### Technical Details
- Version: 1.4.0
- Release Type: stable
- Build Number: 202511020054
- Release Date: 2025-11-02T00:54:07.190Z


## [1.3.9] - 2025-10-31

### Beta
- Version 1.3.9 release

### Technical Details
- Version: 1.3.9
- Release Type: beta
- Build Number: 202510310833
- Release Date: 2025-10-31T08:33:45.755Z


## [1.3.8] - 2025-10-31

### Beta
- Version 1.3.8 release

### Technical Details
- Version: 1.3.8
- Release Type: beta
- Build Number: 202510310801
- Release Date: 2025-10-31T08:01:01.844Z


## [1.3.7] - 2025-10-31

### Beta
- Version 1.3.7 release

### Technical Details
- Version: 1.3.7
- Release Type: beta
- Build Number: 202510310647
- Release Date: 2025-10-31T06:47:39.150Z


## [1.3.6] - 2025-10-31

### Beta
- Version 1.3.6 release

### Technical Details
- Version: 1.3.6
- Release Type: beta
- Build Number: 202510310635
- Release Date: 2025-10-31T06:35:14.616Z


## [1.3.5] - 2025-10-31

### Beta
- Version 1.3.5 release

### Technical Details
- Version: 1.3.5
- Release Type: beta
- Build Number: 202510310421
- Release Date: 2025-10-31T04:21:16.202Z


## [1.3.4] - 2025-10-30

### Beta
- Version 1.3.4 release

### Technical Details
- Version: 1.3.4
- Release Type: beta
- Build Number: 202510302121
- Release Date: 2025-10-30T21:21:17.896Z


## [1.3.2] - 2025-10-27

### Beta
- Updated version display and changelog automation

### Technical Details
- Version: 1.3.2
- Release Type: beta
- Build Number: 202510272149
- Release Date: 2025-10-27T21:49:11.400Z


## [1.2.9] - 2025-10-26

### Bug Fixes
- Fixed TypeScript error where 'event' was possibly null in agenda.tsx
- Updated dependency array to use optional chaining for event.agenda

### Technical Details
- Version bump to 1.2.9
- Build timestamp: 2025-10-26T18:52:00.000Z

## [1.1.7] - 2025-10-15

### Bug Fixes
- Version bump to 1.1.7
- Build: 202510150933
- Release Type: stable

### Technical Details
- Automated version update
- Build timestamp: 2025-10-15T14:33:27.375Z
All notable changes to the BSL 2025 HashPass application will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2025-01-15

### New Features
- User pass management system with database integration
- BSL 2025 event integration with live agenda updates
- Speaker profile system with avatar support and search functionality
- Event agenda with tabbed interface and real-time countdown
- Unified search and filter system across all views
- Dark mode support with proper contrast adjustments
- Event banner component for consistent branding
- Pass card UI with BSL2025 branding and logo seal
- Real-time countdown system for event timing
- Version tracking and display system

### Bug Fixes
- Fixed SVG logo rendering issues by implementing text-based fallback
- Resolved TypeScript undefined property errors with proper null checking
- Fixed agenda data grouping logic for proper day distribution
- Corrected speaker count discrepancies and duplicate entries
- Fixed dark mode contrast issues across all components
- Resolved navigation routing problems between views
- Fixed alphabetical dividers in speaker list
- Corrected filter and search system consistency

### Technical Improvements
- Implemented comprehensive versioning system with semantic versioning
- Added version display component in sidebar
- Created automated version update scripts
- Enhanced error handling and fallback mechanisms
- Improved database integration with proper RLS policies
- Optimized UI performance and rendering

### Breaking Changes
- None in this version

### Notes
- Major UI overhaul with BSL 2025 branding and improved user experience
- All components now support both light and dark themes
- Database schema updated for better data consistency
- Version tracking system implemented for better development workflow

## [1.1.0] - 2025-01-14

### New Features
- Basic event management system
- Speaker listing functionality with search
- Simple agenda display
- Basic authentication system

### Bug Fixes
- Fixed initial setup issues
- Resolved database connection problems

### Breaking Changes
- None

### Notes
- Initial BSL 2025 integration

## [1.0.0] - 2025-01-13

### New Features
- Core HashPass application structure
- Basic navigation system with drawer
- Theme management (light/dark mode)
- Event context system
- Language support (English/Spanish)

### Bug Fixes
- None

### Breaking Changes
- None

### Notes
- Initial HashPass application release
- Foundation for BSL 2025 event integration
