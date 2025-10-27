// /**
//  * 实时悬空连接检查器 (DRC) 插件 (v2 - 兼容懒加载菜单)
//  * * 功能:
//  * 1. 在 "其它" (Extras) 菜单中添加一个带复选框的 "Enable Real-time DRC" 选项。
//  * 2. 默认关闭。
//  * 3. 勾选后, 实时将悬空的连接标红。
//  * 4. 取消勾选后, 移除所有红色高亮。
//  */
Draw.loadPlugin(function(ui) {
    
    // 获取核心 graph 对象
    var graph = ui.editor.graph;
    
    // --- 1. 插件核心状态 ---
    var isRealtimeDrcEnabled = false;
    var actionName = 'toggleRealtimeDRC';
    var modelChangeListener = null;
    var cellConnectedListener = null;

    // --- 2. 核心检查/清理函数 (与之前相同) ---
    
    // 检查并应用样式
    function checkAndApplyDanglingStyles() {
        if (!isRealtimeDrcEnabled) return; // 卫兵语句

        graph.getModel().beginUpdate();
        try {
            var model = graph.getModel();
            var edges = model.getChildEdges(graph.getDefaultParent());
            var badEdges = [], goodEdges = [];

            edges.forEach(function(edge) {
                (edge.source == null || edge.target == null) ?
                    badEdges.push(edge) : goodEdges.push(edge);
            });

            // 标红"坏"边
            graph.setCellStyles('strokeColor', '#FF0000', badEdges);
            graph.setCellStyles('strokeWidth', '3', badEdges);
            graph.setCellStyles('dashed', '1', badEdges);

            // 恢复"好"边
            graph.setCellStyles('strokeColor', null, goodEdges);
            graph.setCellStyles('strokeWidth', null, goodEdges);
            graph.setCellStyles('dashed', null, goodEdges);
        } finally {
            graph.getModel().endUpdate();
        }
    }

    // 清理所有DRC样式
    function clearAllDrcStyles() {
        graph.getModel().beginUpdate();
        try {
            var edges = model.getChildEdges(graph.getDefaultParent());
            graph.setCellStyles('strokeColor', null, edges);
            graph.setCellStyles('strokeWidth', null, edges);
            graph.setCellStyles('dashed', null, edges);
        } finally {
            graph.getModel().endUpdate();
        }
    }

    // --- 3. 监听器管理 (与之前相同) ---
    function addListeners() {
        if (modelChangeListener == null) {
            modelChangeListener = function() { checkAndApplyDanglingStyles(); };
            graph.getModel().addListener(mxEvent.CHANGE, modelChangeListener);
        }
        if (cellConnectedListener == null) {
            cellConnectedListener = function() { checkAndApplyDanglingStyles(); };
            graph.addListener(mxEvent.CELL_CONNECTED, cellConnectedListener);
        }
    }

    function removeListeners() {
        if (modelChangeListener != null) {
            graph.getModel().removeListener(modelChangeListener);
            modelChangeListener = null;
        }
        if (cellConnectedListener != null) {
            graph.removeListener(cellConnectedListener);
            cellConnectedListener = null;
        }
    }

    // --- 4. 核心切换功能 (已更新) ---


    // --- 5. 菜单与动作注册 (基于你的示例的全新方法) ---

    // a. 添加菜单文本
    mxResources.parse('toggleRealtimeDRC=Enable Real-time DRC');

    // b. 注册 Action (动作)
    // 最后一个 'true' 参数告诉 UI 这是一个可切换/可检查的动作
    ui.actions.addAction('toggleRealtimeDRC', function()
    {
        isRealtimeDrcEnabled = !isRealtimeDrcEnabled;
        
        // **关键更新**: 直接更新 Action 的 "checked" 状态
        // 菜单在下次绘制时会自动读取这个状态
        var action = ui.actions.get(actionName);
        // if (action != null) {
        //     action.setChecked(isRealtimeDrcEnabled);
        // }

        if (isRealtimeDrcEnabled) {
            // ui.showToast('Real-time DRC Enabled', 1500);
            addListeners();
            checkAndApplyDanglingStyles();
        } else {
            // ui.showToast('Real-time DRC Disabled', 1500);
            removeListeners();
            clearAllDrcStyles();
        }
    });
    
    // // c. 初始化 Action 的状态
    // var action = ui.actions.get('toggleRealtimeDRC');
    // if (action != null) {
    //     action.setChecked(isRealtimeDrcEnabled);
    // }
    
    // d. "劫持" 'extras' (其它) 菜单的构建函数
    var menu = ui.menus.get('extras');
    
    var oldFunct = menu.funct; // 保存原始的构建函数
    
    // 替换为我们的新函数
    menu.funct = function(menu, parent) {
        
        // 1. 首先，运行原始的函数，构建出所有默认菜单项
        oldFunct.apply(this, arguments);
        
        // 2. 然后，使用 'addMenuItems' 助手来添加我们的自定义项
        //    它会自动处理分隔符 ('-') 和 Action (actionName)
        //    并且它会自动读取 Action 的 'checked' 状态来显示复选框
        ui.menus.addMenuItems(menu, ['-', 'toggleRealtimeDRC'], parent);
    };

    // e. 提示用户插件已加载
    // ui.showToast('Real-time DRC Plugin Loaded (v2)', 2000);
});