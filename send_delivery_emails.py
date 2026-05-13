import os
import resend
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

# Load variables from .env
load_dotenv()

# Configure Resend
resend.api_key = os.getenv("RESEND_API_KEY")

def send_emails():
    # Connect to your Database
    conn = psycopg2.connect(os.getenv("DATABASE_URL"))
    cur = conn.cursor(cursor_factory=RealDictCursor)

    # Find orders that are 'Delivered' but haven't been notified yet
    cur.execute("""
        SELECT id, buyer_email, buyer_name, product_name 
        FROM orders 
        WHERE status = 'Delivered' AND notified_at IS NULL
    """)
    
    orders = cur.fetchall()

    for order in orders:
        try:
            params = {
                "from": os.getenv("FROM_EMAIL"),
                "to": order['buyer_email'],
                "subject": "Your Order has been Delivered!",
                "html": f"<strong>Hi {order['buyer_name']},</strong><p>Your {order['product_name']} is here!</p>",
            }

            resend.Emails.send(params)
            
            # Mark as notified so we don't email them twice
            cur.execute("UPDATE orders SET notified_at = NOW() WHERE id = %s", (order['id'],))
            conn.commit()
            print(f"✅ Email sent to {order['buyer_email']}")

        except Exception as e:
            print(f"❌ Error sending to {order['buyer_email']}: {e}")

    cur.close()
    conn.close()

if __name__ == "__main__":
    send_emails()