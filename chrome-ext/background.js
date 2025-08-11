let captureTabId = null;

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
    if (message.type === 'startCapture' && message.url.endsWith('/classlink-signin.html')) {
        captureTabId = sender.tab.id;

        chrome.storage.local.set({
            captureMode: true,
            originUrl: message.url
        });

        chrome.tabs.update(captureTabId, {
            url: 'https://launchpad.classlink.com'
        });

        sendResponse({ status: 'captureModeOn' });
    }
});

chrome.webNavigation.onCompleted.addListener(async (details) => {
    const tabId = details.tabId;
    const url = details.url;

    chrome.storage.local.get(['captureMode', 'originUrl'], async (data) => {
        if (!data.captureMode || tabId !== captureTabId) return;

        if (url.startsWith('https://myapps.classlink.com')) {
            const cookie = await chrome.cookies.get({
                url: 'https://myapps.classlink.com',
                name: 'clsession'
            });

            if (cookie && data.originUrl) {
                const redirectUrl = new URL(data.originUrl);
                redirectUrl.searchParams.set('clsession', cookie.value);

                chrome.tabs.update(tabId, {
                    url: redirectUrl.toString()
                });

                chrome.storage.local.set({ captureMode: false, originUrl: null });
                captureTabId = null;
            }
        }
    });
});
