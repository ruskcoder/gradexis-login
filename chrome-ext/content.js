chrome.runtime.sendMessage({
    type: 'startCapture',
    url: window.location.href
}, response => {
    console.log("Capture mode triggered");
});