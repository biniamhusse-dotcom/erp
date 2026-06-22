"""
MISESO ERP - Python MySQL Connection Pool Wrapper
Dependencies: mysql-connector-python
"""
import os
import mysql.connector
from mysql.connector import pooling
from contextlib import contextmanager

# Pull Database Settings from environment variables
DB_HOST = os.environ.get("DB_HOST", "localhost")
DB_PORT = os.environ.get("DB_PORT", "3306")
DB_NAME = os.environ.get("DB_NAME", "miseso_erp")
DB_USER = os.environ.get("DB_USER", "root")
DB_PASS = os.environ.get("DB_PASS", "secure_password")

try:
    # Initialize connection pool using mysql.connector built-in module
    db_pool = pooling.MySQLConnectionPool(
        pool_name="miseso_pool",
        pool_size=10, # Maintain up to 10 active connection leases
        host=DB_HOST,
        port=int(DB_PORT),
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASS
    )
    print("MySQL Connection Pool initialized successfully.")
except Exception as e:
    print(f"Error initializing connection pool: {e}")
    db_pool = None

@contextmanager
def get_db_connection():
    """
    Thread-safe context manager to lease database connections from the MySQL pool.
    """
    if not db_pool:
        raise ConnectionError("Connection pool not initialized. Check your settings.")
    
    conn = db_pool.get_connection()
    try:
        yield conn
        conn.commit()
    except Exception as err:
        conn.rollback()
        print(f"Transaction execution failed: {err}")
        raise
    finally:
        # Closes proxy socket cleanly and returns connection to the pool
        conn.close()