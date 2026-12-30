# Administration

Open [local administration](http://127.0.0.1:3000/admin-login) and sign in using the existing Supabase administrator. Use Sign out in the Operations sidebar on shared devices. Recovery requires an allowed redirect to the site's /admin-login URL. Open the email link in the same browser and choose Set new password.

## Handling orders

1. Choose Orders and filter by reference, customer, state or dates in India. Administrators can export up to 5,000 matches. Narrow the dates for larger exports.
2. Open a reference to check the address, items and customer instructions. Add an internal note with any decisions. Print or save the order summary as a PDF. This summary is not a tax invoice.
3. Review cancellation flags before packing. Bulk processing moves selected confirmed orders to processing individually. Check the completion count and review any conflicts.
4. Mark the order packed, save courier details and an HTTPS tracking link, then mark it shipped. Delivery and collection are separate.
5. Administrators record the full amount only after receiving it. CAPTURED means collected. The refund control records an offline refund after cancellation or return. It never transfers money.
6. Cancellation restores all units. Accept a return only after receiving the goods. Choose restocking only when every item is saleable. Declining restocking leaves quantities unchanged.

New order creates an unlinked guest order. No customer account is assigned by email. Active catalog items are required. Changes made in this development panel persist.

## Permissions and other pages

Staff can review orders, progress fulfilment, edit shipping, record notes, review reports and manage inquiries. Administrators also control collection, cancellation, accepted returns, exports, manual orders, categories, stock and packages. The team and customer views are read-only.

Use Dashboard → Products to create products or change pricing and visibility. Use Inventory for individual variant counts. Choose Hajj packages or Umrah packages to add a draft, then check Publish when ready. Inquiry contact links open the relevant app. Review the message before sending.

## Customer accounts and website settings

Customers can edit their profile, manage Indian delivery addresses and sign out at /account. Saving the first address makes it the default. Select another default by editing that address and ticking Default for checkout. Changes apply to future checkouts. Existing orders keep their original shipping details.

For recovery, choose Forgot password on /login and follow the email link in the same browser. For local testing, include http://127.0.0.1:3000/password/recover in the Supabase Auth redirect allowlist. Keep production redirects restricted to the intended HTTPS site.

Administrators can open /admin/website to publish the homepage headline, announcement messages, business contacts, WhatsApp and Instagram details, FAQs and policy text. Each form saves separately. Leave the headline blank to restore the original design. Leave announcements blank to hide the bar. Clear a policy override to use the original page. Publishing a policy changes the displayed text only. Review checkout and fulfilment rules separately.

## Online store

Open **Admin → Online store** at `/admin/store`. Store managers need the ADMIN role. MARG continues to handle counter sales. Keep online stock physically allocated and record any transfers manually.

### Set up a product

1. Choose Products → New product. Enter a unique URL slug, customer-facing details and a category. Create missing categories in the existing Categories page.
2. Set the MRP and the actual selling price for each option. A higher MRP shows a discount. Enter the private unit cost if known. Use a unique SKU per color or size.
3. Add shared photos or override them for an option. Upload up to 12 photos per gallery in JPG, PNG, AVIF or WebP, up to 4 MB each. Files are converted to WebP and stored immediately. Anyone with a photo URL can view it. Upload only product images. Removing a photo unlinks it from the listing.
4. For the pearl Tasbih gift set, enter the selling price first and choose **Load Tasbih colors & photos** on a new product. Verify the generated shades and details against the actual stock. Set each of the seven online counts individually.
5. Save a draft, or choose Published to list the item in a visible category. Disable an option to hide it. Archive discontinued products to keep their order records. Only unpublished items with no stock, reservations or linked customer activity can be deleted.

### Import and count stock

Open Excel import. Choose the original REPORT_0.XLS or a first worksheet with Name, Qty and Rate. Optional columns include SKU, Cost and MRP. Uploads support XLS, XLSX and CSV. The preview is local to your browser. Only selected rows are sent for import.

Check the proposed SKUs, pack sizes, source counts and unit prices. A dash means unconfirmed. Assign one category per selection and fill in **Online** only for quantities set aside for this website. Confirm to create unpublished drafts. Existing SKUs are blocked. Importing more categories from the same preview is possible after saving. No automatic MARG sync runs.

Stock edits set absolute counts. The available amount excludes reservations. Check every edited row before saving, including rows outside the search filter. Enter a reason. A stale count or an attempt to reduce stock below reservations blocks the batch. Refresh and reconcile with History before retrying.

### Orders, notifications and reports

- **Store alerts** counts new orders and stock events while the admin panel is open. It checks every minute on visible tabs. Opening Alerts marks events as seen in that browser. The low stock list uses each SKU's threshold.
- Signed-in customers can request or cancel one email for an unavailable option. Configure RESEND_API_KEY, RESEND_FROM_EMAIL with a verified sender and NEXT_PUBLIC_APP_URL with the HTTPS storefront address before launch. Saving stock, publishing a product or returning stock starts a delivery attempt for up to 25 eligible requests. Pending requests stay queued. Use **Retry available alerts** for retries or remaining batches.
- **Coupons** supports percentage or flat INR discounts, minimum spend, expiry at the end of the selected day in India and an enabled switch. Update promotional text in Website settings if an advertised offer changes.
- **Reviews** lets administrators approve or hide reviews. Signed-in purchasers can submit or revise a review after delivery. Edits require approval again.
- **Analytics** shows orders from today, this week or this month by creation date in India. Gross profit uses paid merchandise revenue after discounts less purchase cost at checkout. Orders with incomplete costs are flagged and excluded. Current inventory valuation includes hidden products. Use Orders to inspect individual purchases and export records.
