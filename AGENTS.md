# ShopLedger development

Run node --test after changes. Keep tests in memory. Use a disposable copy of data/db.json for HTTP checks. Keep customer data, admin keys and private transcripts out of commits. Preserve wholesale holds when reserving or restoring stock. Check repeated product IDs and repeated cancellations.
