# Order Delivery Email Notifier

Tiny Python service that watches your PostgreSQL `orders` table and emails the
buyer (via **SendGrid**, free tier = 100 emails/day) the moment an order's
status flips to `Delivered`.

## 📁 Files

```
order-delivery-emailer/
├── send_delivery_emails.py     # Main script
├── templates/
│   └── delivered_email.html    # HTML email template (Jinja2)
├── schema.sql                  # Required `orders` table columns
├── requirements.txt            # Python dependencies
├── .env.example                # Environment variable template
└── README.md
```

## 🚀 Setup

1. **Install dependencies**

   ```bash
   pip install -r requirements.txt
   ```

2. **Create a SendGrid account** → https://signup.sendgrid.com (free tier)
   - Create an API key: Settings → API Keys → _Full Access_
   - Verify a sender email: Settings → Sender Authentication

3. **Configure environment**

   ```bash
   cp .env.example .env
   # then edit .env with your real values
   ```

4. **Apply the schema** (only if your `orders` table doesn't already have these columns)

   ```bash
   psql $DATABASE_URL -f schema.sql
   ```

   Key columns the script needs:
   - `status` (text) — must contain the value `'Delivered'`
   - `notified_at` (timestamptz) — script sets this after emailing
   - `buyer_email`, `buyer_name`, `product_name`, `quantity`, `total_amount`

## ▶️ Run it

```bash
python send_delivery_emails.py
```

It scans for delivered-but-unnotified orders, emails each buyer, and marks
`notified_at = NOW()` so nobody gets emailed twice.

## ⏰ Schedule it

Run every 5 minutes via **cron**:

```cron
*/5 * * * * cd /path/to/order-delivery-emailer && /usr/bin/python send_delivery_emails.py >> emailer.log 2>&1
```

Or via **Windows Task Scheduler**, **GitHub Actions**, **Render Cron Job**,
**Railway scheduled job**, etc.

## 💡 How it knows what to send

The query is:

```sql
SELECT ... FROM orders
WHERE status = 'Delivered' AND notified_at IS NULL;
```

So whenever your app (or an admin) updates `status` to `'Delivered'`, the next
run picks it up. No webhooks, no triggers needed — just a status column.

## 🔄 Alternative: trigger instantly via PostgreSQL `NOTIFY`

If you want **instant** notification instead of polling, add a trigger that
fires `pg_notify('order_delivered', NEW.id)` and have the script `LISTEN`
on that channel. Polling every few minutes is simpler and totally fine for
most stores.

## 📨 Free alternatives to SendGrid

- **Mailgun** — 100 emails/day free, similar API
- **Brevo (Sendinblue)** — 300 emails/day free
- **Gmail SMTP** — 500/day free, use `smtplib` instead of SendGrid
- **AWS SES** — 62k/month free if sending from EC2

Swap out the `send_email()` function and you're set.
