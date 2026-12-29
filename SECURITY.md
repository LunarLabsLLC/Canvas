# Security policy

## Supported versions

Only the latest minor release line receives security fixes. Prereleases (`-alpha`, `-beta`, `-rc`) are not supported.

## Reporting a vulnerability

Do not open a public issue. Use the repository's private vulnerability reporting (GitHub: Security → Report a vulnerability; Forgejo: contact the maintainers listed in the repository profile) and include:

- affected version or commit
- reproduction steps or proof of concept
- impact as you understand it

You get an acknowledgement within 3 working days and a status update at least every 7 days until the issue is resolved. Fixes ship as `security:` commits and appear under **Security** in the changelog. Coordinated disclosure happens once a fixed release is available.

## Verifying releases

Every release carries `SHA256SUMS`, a Sigstore bundle `SHA256SUMS.sigstore.json` and SBOMs (`sbom.cdx.json`, `sbom.spdx.json`). Verify before use:

```sh
cosign verify-blob --bundle SHA256SUMS.sigstore.json \
  --certificate-identity "https://github.com/OWNER/REPO/.github/workflows/release.yml@refs/heads/main" \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  SHA256SUMS
sha256sum -c SHA256SUMS
```

Key-signed releases (Forgejo) verify with `cosign verify-blob --key cosign.pub --bundle SHA256SUMS.sigstore.json SHA256SUMS`.
