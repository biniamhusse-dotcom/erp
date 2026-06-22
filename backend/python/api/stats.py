"""
MISESO ERP - Python Data Processing Utility (MySQL version)
Calculates project financial statistics
"""
import sys
import os
import json

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from config.db import get_db_connection

def calculate_operational_stats():
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT 
                        COALESCE(SUM(budget), 0) AS total_budget,
                        COALESCE(SUM(spent), 0) AS total_spent,
                        COUNT(id) AS active_projects_count
                    FROM projects 
                    WHERE status != 'Done';
                """)
                row = cur.fetchone()
                
                if row:
                    total_budget, total_spent, active_count = row
                    
                    used_percentage = (total_spent / total_budget * 100) if total_budget > 0 else 0
                    
                    analytics = {
                        "status": "success",
                        "total_allocated_budget": float(total_budget),
                        "total_spent_ytd": float(total_spent),
                        "utilization_rate": round(float(used_percentage), 2),
                        "monitored_projects": active_count
                    }
                    return json.dumps(analytics, indent=2)
    except Exception as e:
        return json.dumps({
            "status": "error",
            "message": f"Analytics processing execution failed: {str(e)}"
        })

if __name__ == "__main__":
    results = calculate_operational_stats()
    print(results)