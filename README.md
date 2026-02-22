# OEE Optimizer Agent

An [OpenShopFloor](https://github.com/BavarianAnalyst/openshopfloor) agent that performs deep OEE (Overall Equipment Effectiveness) analysis using a multi-agent architecture.

## What it does

4 specialist agents analyze different OEE dimensions, followed by a moderated discussion, debate, and synthesized action plan:

- **Availability Specialist** — Downtime patterns, changeover analysis
- **Performance Specialist** — Cycle time deviations, speed losses
- **Quality Specialist** — Scrap rates, rework trends, NIO correlation
- **Moderator** — Synthesizes findings, facilitates debate, generates action plan

## Usage

Deploy via the OpenShopFloor Marketplace or run locally:

```yaml
name: OEE Optimizer
entry: src/main.ts
timeout: 600
```

## License

AGPL-3.0 — see [LICENSE](LICENSE)
