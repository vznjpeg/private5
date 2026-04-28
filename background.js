// Background service worker for the Twitter Viral Scraper extension
// This handles extension lifecycle and any background operations

chrome.runtime.onInstalled.addListener(() => {
  console.log('Twitter Viral Scraper extension installed');
});
