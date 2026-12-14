# Required fields per asset type (from the process flow)
REQUIRED = {
  "tv": ["location", "tag", "purchased_year", "po_id", "brand_model", "size"],
  "ip_phone": ["location", "tag", "purchased_year", "po_id", "brand_model"],
  "printer_scanner": ["location", "tag", "purchased_year", "po_id", "brand_model", "hostname", "network_type"],
  "pc": ["location", "tag", "purchased_year", "po_id", "hostname", "os", "motherboard", "cpu", "ram",
         "display_card", "hard_disk", "monitor", "ict_tag"],
}
def validate_asset(asset_type, section, d, has_issue, remarks):
    """Step: System Validates Asset Information -> list of errors (empty = valid)."""
    errs = [f"{k} is required" for k in REQUIRED.get(asset_type, []) if not str(d.get(k, "")).strip()]
    if section is None: errs.append("Department/section assignment is unclear")
    if has_issue and not remarks.strip(): errs.append("Remarks/recommendation required when an issue is found")
    if asset_type == "pc" and d.get("location") not in ("Luinab", "Gaisano", "Robinson", "Palao"):
        errs.append("PC location must be Luinab, Gaisano, Robinson or Palao")
    return errs
