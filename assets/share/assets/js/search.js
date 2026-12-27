// SPDX-License-Identifier: GPL-2.0-or-later
// Filter Puma's pre-rendered search result list locally. No network or HTML injection.
(() => {
  const query = (new URLSearchParams(location.search).get("s") || "").trim();
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const label = document.querySelector(".pTerm--title span");
  document.querySelector(".search-field").value = query;
  label.textContent = query || "全部听记";
  let count = 0;
  for (const item of document.querySelectorAll(".pBlock--item")) {
    const text = item.dataset.searchText.toLocaleLowerCase();
    if (words.every(word => text.includes(word))) count++;
    else item.remove();
  }
  if (count === 0) label.textContent = "没有找到「" + query + "」";
})();
