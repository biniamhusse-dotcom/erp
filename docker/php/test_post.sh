#!/bin/sh
echo "=== A) full payload ==="
curl -s -w "\nHTTP:%{http_code}\n" -X POST -H "Content-Type: application/json" \
  -d '{"id":"PRJ-DEMO-001","name":"Bole Apartment Interior","client":"Abebe Kebede","manager":"Eng. Samuel","site":"Bole","start_date":"2026-06-05","deadline_date":"2026-12-15","budget":100000,"status":"Planning","priority":"Medium","type":"Construction"}' \
  "http://localhost/backend/php/api/data.php?resource=projects"

echo ""
echo "=== B) missing dates (should error) ==="
curl -s -w "\nHTTP:%{http_code}\n" -X POST -H "Content-Type: application/json" \
  -d '{"id":"PRJ-DEMO-002","name":"x","client":"y","manager":"z","site":"a","budget":1,"status":"Planning","priority":"Medium","type":"Construction"}' \
  "http://localhost/backend/php/api/data.php?resource=projects"

echo ""
echo "=== C) read back ==="
curl -s "http://localhost/backend/php/api/data.php?resource=projects" | grep -o '"id":"PRJ-DEMO-001"[^}]*}'

echo ""
echo "=== D) cleanup ==="
curl -s -X DELETE "http://localhost/backend/php/api/data.php?resource=projects&id=PRJ-DEMO-001"
echo ""
