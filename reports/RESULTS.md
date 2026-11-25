# TicketDedupRouter — measured local run

Small authored ticket experiment with learned routing and fixed cosine duplicate threshold. Different accounts intentionally challenge topic-only matching.

## Results

```json
{
  "routing_accuracy": 1.0,
  "duplicate_cases": [
    {
      "a": 0,
      "b": 1,
      "duplicate": true,
      "cosine": 0.9477031230926514,
      "predicted": true
    },
    {
      "a": 0,
      "b": 2,
      "duplicate": false,
      "cosine": 0.7434321045875549,
      "predicted": false
    },
    {
      "a": 1,
      "b": 2,
      "duplicate": false,
      "cosine": 0.7730867862701416,
      "predicted": false
    },
    {
      "a": 0,
      "b": 3,
      "duplicate": false,
      "cosine": 0.02846594527363777,
      "predicted": false
    }
  ],
  "duplicate_threshold": 0.8,
  "checks": [
    "Routing texts separated",
    "Actual pretrained pair similarities"
  ],
  "scope": "Small authored ticket experiment with learned routing and fixed cosine duplicate threshold. Different accounts intentionally challenge topic-only matching."
}
```

Local experiment assertions passed. This does not establish production readiness or performance on real customer data. Source fingerprints and dependency versions are in results.json.
