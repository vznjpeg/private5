chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getTweets') {
    const tweets = extractViralTweets(request.likeThreshold);
    sendResponse({ tweets });
  }
});

function extractViralTweets(likeThreshold) {
  const viralTweets = [];

  // Find all tweet containers (Twitter/X uses different selectors)
  const tweetSelectors = [
    'article',
    '[data-testid="tweet"]',
    '[role="article"]'
  ];

  let tweetElements = [];

  for (const selector of tweetSelectors) {
    const elements = document.querySelectorAll(selector);
    if (elements.length > 0) {
      tweetElements = Array.from(elements);
      break;
    }
  }

  tweetElements.forEach(element => {
    const tweetData = extractTweetData(element, likeThreshold);
    if (tweetData && tweetData.likes >= likeThreshold) {
      viralTweets.push(tweetData);
    }
  });

  // Sort by likes in descending order
  viralTweets.sort((a, b) => b.likes - a.likes);

  return viralTweets;
}

function extractTweetData(element, likeThreshold) {
  try {
    // Extract author information
    const authorLink = element.querySelector(
      'a[role="link"][href*="/"][href*="status"], a[role="link"][data-testid="User-Name"]'
    );
    if (!authorLink) return null;

    const authorUrl = authorLink.getAttribute('href');
    if (!authorUrl) return null;

    const authorHandle = authorUrl.split('/')[1];
    const authorName = element.querySelector(
      '[data-testid="User-Name"] span, [dir="ltr"] span'
    )?.textContent || authorHandle;

    // Extract tweet text
    const textElement = element.querySelector('[data-testid="tweetText"]');
    if (!textElement) return null;

    const text = textElement.innerText;

    // Extract engagement metrics
    const likes = extractNumber(element, 'favorite');
    const retweets = extractNumber(element, 'retweet');
    const replies = extractNumber(element, 'reply');

    // Extract tweet URL
    const tweetLink = element.querySelector('a[href*="/status/"]');
    const url = tweetLink ? `https://x.com${tweetLink.getAttribute('href')}` : null;

    if (!url) return null;

    return {
      text,
      authorName: authorName.trim(),
      authorHandle: authorHandle.trim(),
      likes,
      retweets,
      replies,
      url
    };
  } catch (error) {
    return null;
  }
}

function extractNumber(element, type) {
  const selectors = {
    favorite: [
      '[data-testid="like"] span',
      'button[data-testid$="like"] span',
      'button span[data-testid="like"]'
    ],
    retweet: [
      '[data-testid="retweet"] span',
      'button[data-testid$="retweet"] span'
    ],
    reply: [
      '[data-testid="reply"] span',
      'button[data-testid$="reply"] span'
    ]
  };

  const selector = selectors[type];
  if (!selector) return 0;

  let number = 0;

  for (const sel of selector) {
    const elements = Array.from(document.querySelectorAll(sel));
    for (const el of elements) {
      const text = el.textContent.trim();
      const parsed = parseNumberText(text);
      if (parsed > number) {
        number = parsed;
      }
    }
  }

  return number;
}

function parseNumberText(text) {
  if (!text) return 0;

  text = text.toLowerCase().trim();

  // Handle different number formats
  if (text.includes('k')) {
    return Math.floor(parseFloat(text) * 1000);
  }
  if (text.includes('m')) {
    return Math.floor(parseFloat(text) * 1000000);
  }

  const num = parseInt(text, 10);
  return isNaN(num) ? 0 : num;
}
