function hideAdsAndAttributes() {
  const elementsToHide = [
    '[class="inner_section section_wrap_poll mb20"]',
    '[id="button-adblock"]', '[id="supper_masthead"]',
    '[id="sync_bgu_and_masthead"]',
    '[class="item-box-cate"]',
    '[class="wrap-hd-adblock"]',
    '[class="box-category box-ebank-qt"]',
    '[class="menu_grid2 width_common"]',
    '[class="contact downloadapp"]',
    '[class="guitoasoan_btn ads_btn"]',
    '[class="mb30 guitoasoan_btn ads_btn"]',
    '[class="list_item_panel width_common"]',
    '[class="ads"]', '[class="list-link"]',
    '[class="container box-news-other-site"]',
    '[class="width_common app_info vne_app"]',
    '[class*="section box_300_targer clearfix"]', 
    '[class*="newsletters_footer_mb coppy_right_info width_common"]',
    '[class*="installvneapp installvneapp--small js_installvneapp"]',
    '[id*="newsletters"]', '[id*="podcastIcon"]', '[class="inner_ads"]',
    '[id*="banner_top"]', '[id*="raovat"]', '[id*="thongtindoanhnghiep"]',
    '[class="width_common box-ewiki animated animatedFadeInUp fadeInUp"]',
  ];

  const unwantedLinks = [
    'li.item-menu > a[href*="raovat.vnexpress.net"]',
    'li.item-menu > a[href*="startup.vnexpress.net"]',
    'li.link > a[href*="raovat.vnexpress.net"]',
    'li.link > a[href*="startup.vnexpress.net"]',
  ];

  // Hide elements based on 'elementsToHide'
  elementsToHide.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.style.display = 'none'; // Hide the element
    });
  });

  // Hide the <li> containing unwanted links
  unwantedLinks.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      const listItem = element.closest('li'); // Find the closest <li> parent
      if (listItem) {
        listItem.style.display = 'none'; // Hide the whole <li>
      }
    });
  });
}

function monitorAdsAdvanced() {
  const observer = new MutationObserver(() => {
    hideAdsAndAttributes();
  });

  function startObserver() {
    if (document.body) {
      observer.observe(document.body, {
        childList: true, // Listen to changes in the list
        subtree: true,   // Track all branches in DOM
      });
      hideAdsAndAttributes(); // Hide elements immediately at the start
    } else {
      setTimeout(startObserver, 50); // Retry later if 'document.body' is not ready
    }
  }

  startObserver();
}

// Run the script
monitorAdsAdvanced();
