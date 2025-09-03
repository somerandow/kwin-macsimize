var state = {
    savedDesktops: {},
    currentWindow: {},
    trackedWindows: undefined,
    enabled: true
};

function log(msg) {
    print("KWinMax2NewVirtualDesktop: " + msg);
}

function moveToNewDesktop() {
    var win = state.currentWindow;
    // TODO: Save desktops by ID, not object
    if (win.onAllDesktops){
        state.savedDesktops[win.internalId] = [-1];
    } else {
        console.log("Saved desktops: " + win.desktops);
        state.savedDesktops[win.internalId] = [];
        for (let i = 0; i < win.desktops.length; i++) {
            state.savedDesktops[win.internalId].push(win.desktops[i]);
            console.log(win.desktops[i].id);
            console.log(win.desktops[i].name);
        }
    }
    var nextDesktop = workspace.desktops.length
    workspace.createDesktop(nextDesktop, win.resourceName);
    var desktopObj = workspace.desktops[nextDesktop];
    win.onAllDesktops = false;
    win.desktops = [desktopObj];
    workspace.currentDesktop = desktopObj;
    workspace.activeWindow = win;
}

function moveBack() {
    var win = state.currentWindow;
    var saved = state.savedDesktops[win.internalId];
    var toRemove = win.desktops[0];
    if (saved === undefined) {
        log("Ignoring window not previously seen: " + win.resourceName);
        return;
    }
    // Indicates window should be restored to all desktops
    if (saved.length == 1 && saved[0] == -1) {
        log("Restore window to all desktops");
        win.desktops = [];
        win.onAllDesktops = true;
        workspace.currentDesktop = workspace.desktops[0];
    } else {
        log("Restore window to desktops: " + saved);
        // win.desktops.pop();
        win.desktops = [];
        for (let i = 0; i < saved.length; i++) {
            win.desktops.push(saved[i]);
            console.log(win.desktops[i].id);
            console.log(win.desktops[i].name);
            workspace.currentDesktop = win.desktops[0];
        }
    }
    workspace.activeWindow = win;
    workspace.removeDesktop(toRemove);
}

function fullHandler(mode) {
    console.log("********Handling fullscreen");
    if (mode == 3) {
        console.log("****going to maximize")
        moveToNewDesktop();
    } else {
        console.log("Deactivated");
        moveBack();
    }
}


function handleDesktopChange() {
    for (let i = 0; i < workspace.desktops.length; i++){
        state.desktops[workspace.desktops[i].id] = workspace.desktops[i];
    }
    for (let i = 0; i < state.desktops.length; i++){
        console.log(state.desktops[i].name);
    }
}

function handleActivation(win) {
    // disconnectCurrentWindow();
    // Set current window to newly activated window
    state.currentWindow = win;
    console.log("currentWindow changed to: " + win.resourceName);
    console.log(state.currentWindow);
    // Subscribe to window maximize event
    if (!state.trackedWindows.has(win.internalId)){
        // Track window so we don't connect multiple times, since there's no way to disconnect apparently
        var handle = state.currentWindow.maximizedAboutToChange.connect(fullHandler);
        state.trackedWindows.add(win.internalId);
    }
    // console.log("***BREAK")
}

function install() {
    state.trackedWindows = new Set();
    workspace.windowActivated.connect(handleActivation);
    // workspace.desktopsChanged.connect(handleDesktopChange);
    log("Handler installed");
}

function uninstall() {
    // disconnectCurrentWindow();

    workspace.windowActivated.disconnect();
    log("Handler cleared");
}

// registerUserActionsMenu(function(client){
//     return {
//         text: "Maximize to New Desktop",
//         items: [
//             {
//                 text: "Enabled",
//                 checkable: true,
//                 checked: state.enabled,
//                 triggered: function() {
//                     state.enabled = !state.enabled;
//                     if (state.enabled) {
//                         install();
//                     } else {
//                         uninstall();
//                     }
//                 }
//             },
//         ]
//     };
// });

install();
