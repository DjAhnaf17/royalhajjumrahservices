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
