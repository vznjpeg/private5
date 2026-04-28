const LIKE_THRESHOLD = 80;

document.getElementById('scrapeBtn').addEventListener('click', scrapeViralTweets);

async function scrapeViralTweets() {
  const username = document.getElementById('username').value.trim();

  if (!username) {
    showStatus('Please enter a Twitter username', 'error');
    return;
  }

  const cleanUsername = username.replace(/^@/, '');
  const statusDiv = document.getElementById('status');
  const tweetsList = document.getElementById('tweetsList');

  showStatus('Opening Twitter profile...', 'loading');
  document.getElementById('scrapeBtn').disabled = true;

  try {
    const tweets = await fetchViralTweets(cleanUsername);

    if (tweets.length === 0) {
      showStatus(`No tweets found with ${LIKE_THRESHOLD}+ likes`, 'error');
      tweetsList.innerHTML = '<div class="empty-state">No viral tweets found</div>';
    } else {
      showStatus(`Found ${tweets.length} viral tweet(s)!`, 'success');
      renderTweets(tweets);
    }
  } catch (error) {
    showStatus(`Error: ${error.message}`, 'error');
    tweetsList.innerHTML = '';
  } finally {
    document.getElementById('scrapeBtn').disabled = false;
  }
}

async function fetchViralTweets(username) {
  const tweets = [];

  // Try to fetch from the current active tab (if it's Twitter)
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (activeTab.url.includes('twitter.com') || activeTab.url.includes('x.com')) {
    // Use content script to extract tweets from current page
    const result = await chrome.tabs.sendMessage(activeTab.id, {
      action: 'getTweets',
      username: username,
      likeThreshold: LIKE_THRESHOLD
    });

    if (result && result.tweets) {
      tweets.push(...result.tweets);
    }
  } else {
    // Open Twitter profile and scrape
    const profileUrl = `https://x.com/${username}`;
    const newTab = await chrome.tabs.create({ url: profileUrl });

    // Wait for page to load
    await new Promise(resolve => setTimeout(resolve, 3000));

    try {
      const result = await chrome.tabs.sendMessage(newTab.id, {
        action: 'getTweets',
        username: username,
        likeThreshold: LIKE_THRESHOLD
      });

      if (result && result.tweets) {
        tweets.push(...result.tweets);
      }

      // Close the tab after scraping
      await chrome.tabs.remove(newTab.id);
    } catch (error) {
      await chrome.tabs.remove(newTab.id);
      throw new Error('Failed to scrape tweets from profile page');
    }
  }

  return tweets;
}

function renderTweets(tweets) {
  const tweetsList = document.getElementById('tweetsList');
  tweetsList.innerHTML = '';

  tweets.forEach(tweet => {
    const tweetEl = document.createElement('div');
    tweetEl.className = 'tweet';

    const authorDiv = document.createElement('div');
    authorDiv.className = 'tweet-author';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'tweet-author-name';
    nameSpan.textContent = tweet.authorName;

    const handleSpan = document.createElement('span');
    handleSpan.className = 'tweet-author-handle';
    handleSpan.textContent = `@${tweet.authorHandle}`;

    authorDiv.appendChild(nameSpan);
    authorDiv.appendChild(handleSpan);

    const textDiv = document.createElement('div');
    textDiv.className = 'tweet-text';
    textDiv.textContent = tweet.text;

    const statsDiv = document.createElement('div');
    statsDiv.className = 'tweet-stats';

    const likeStat = document.createElement('span');
    likeStat.className = 'tweet-stat';
    likeStat.innerHTML = `<strong>${tweet.likes}</strong> ❤️`;

    const replyStat = document.createElement('span');
    replyStat.className = 'tweet-stat';
    replyStat.innerHTML = `<strong>${tweet.replies}</strong> 💬`;

    const retweetStat = document.createElement('span');
    retweetStat.className = 'tweet-stat';
    retweetStat.innerHTML = `<strong>${tweet.retweets}</strong> 🔄`;

    statsDiv.appendChild(likeStat);
    statsDiv.appendChild(replyStat);
    statsDiv.appendChild(retweetStat);

    const link = document.createElement('a');
    link.className = 'tweet-link';
    link.href = tweet.url;
    link.target = '_blank';
    link.textContent = 'View on Twitter';

    tweetEl.appendChild(authorDiv);
    tweetEl.appendChild(textDiv);
    tweetEl.appendChild(statsDiv);
    tweetEl.appendChild(link);

    tweetsList.appendChild(tweetEl);
  });
}

function showStatus(message, type = 'loading') {
  const statusDiv = document.getElementById('status');
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;
}
