# What Is a No-Logs VPN Policy? How to Evaluate Privacy Claims

No-logs means the VPN provider commits to **not recording your activity data**: which sites you visit, what you transfer, exactly when you connect. It minimizes the unavoidable "trust the provider" premise — they can't see what was never stored.

---


![In this guide — What Is a No-Logs VPN Policy? How to Eva…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-no-logs-vpn/points.en.svg)

## What "logs" actually means

| Log type | Contents | Severity |
| --- | --- | --- |
| Activity logs | Sites visited, content transferred, files downloaded | 🔴 Literally your browsing history — the worst |
| Connection logs | Connect times, your real IP, assigned IP, data volume | 🟡 Correlates "you used that exit" |
| Diagnostic logs | Crash reports, anonymized performance stats | 🟢 Usually acceptable |

Strict no-logs = neither of the first two is kept. Providers claiming "no-logs" while storing connection timestamps are playing word games — that's enough to trace "who used which IP when".

## Claims vs proof

"We don't log" is marketing until proven. Credibility comes in three levels:

1. **Third-party audits**: independent firms (PwC, Deloitte, Cure53…) verify code and server configs, publishing reports
2. **Court-proven**: subpoenaed for data and had nothing to hand over (real incidents have validated several major providers)
3. **Technical architecture**: RAM-only servers (run in memory, wiped on power loss), open-source auditable clients

Anyone writing "military-grade privacy" on the homepage while retaining "necessary data collection" clauses in the policy — skip.

## Three things to read in the privacy policy

- **What follows "we may collect"**: connection timestamps, bandwidth, device info all count as collection
- **Retention period**: "no-logs" + "30 days of technical data" means a 30-day window exists
- **Jurisdiction**: registration determines who can compel data (Five Eyes carries theoretical risk, though nothing logged means little to compel)

## Limits of no-logs

- **Providers can still see live traffic** — no-logs means nothing is kept, not that nothing is visible
- **Signup/payment data still exists**: email and payment records are separate (true anonymity needs anonymous accounts + crypto)
- **Free tiers can be no-logs too**: [MirrorSpeed](https://www.mirrorspeed.com/) doesn't record activity on its free tier

## Simple decision rule

Transparent model + clean track record → usable; audited or court-proven → preferred; vague policies or data-monetized free tiers → avoid.

Related: [Is free VPN safe?](/en/blog/is-free-vpn-safe) · [Does a VPN hide browsing history?](/en/blog/does-vpn-hide-browsing-history)
