// 商品数据列表：可直接修改/添加/删除商品，id唯一，分类对应分类按钮的筛选值
const 商品数据 = [
    {id:1,名称:"智能手机",价格:999,分类:"electronics",图片:"images/智能手机.jpg"},
    {id:2,名称:"男士休闲T恤",价格:89,分类:"clothing",图片:"images/tshirt.jpg"},
    {id:3,名称:"布艺沙发",价格:2999,分类:"home",图片:"images/sofa.jpg"},
    {id:4,名称:"巧克力礼盒",价格:399,分类:"food",图片:"images/chocolate.jpg"},
    {id:5,名称:"智能手表",价格:1999,分类:"electronics",图片:"images/smartwatch.jpg"},
    {id:6,名称:"女士连衣裙",价格:8999,分类:"clothing",图片:"images/dress.jpg"},
    {id:7,名称:"陶瓷餐具套装",价格:1299,分类:"home",图片:"images/tableware.jpg"},
    {id:8,名称:"有机咖啡豆",价格:599,分类:"food",图片:"images/coffee.jpg"},
];

// 购物车数据：从本地存储读取，没有则为空数组（关闭页面后购物车数据不丢失）
let 购物车 = JSON.parse(localStorage.getItem('cart') || '[]');
// 当前轮播图索引：控制显示第几张轮播图，初始为0（第一张）
let 当前轮播 = 0;

// 简化DOM选择：封装document.querySelector，$('选择器')等价于document.querySelector('选择器')
function $(s) { return document.querySelector(s); }
// 简化DOM选择：封装document.querySelectorAll，$$('选择器')返回所有匹配元素的数组
function $$(s) { return document.querySelectorAll(s); }

// 更新购物车数量：计算购物车总商品数，更新导航栏的数量显示，并保存到本地存储
function 更新购物车数量() {
    // 计算总数量：遍历购物车，累加每个商品的数量
    const 总数 = 购物车.reduce((s, i) => s + i.数量, 0);
    // 修改导航栏购物车数量的显示文字
    $("#购物车数量").textContent = 总数;
    // 将购物车数据保存到本地存储（localStorage），持久化存储
    localStorage.setItem('cart', JSON.stringify(购物车));
}

// 添加商品到购物车：参数id是商品ID
function 添加到购物车(id) {
    // 根据ID查找商品数据
    const p = 商品数据.find(x => x.id === id);
    // 查找购物车中是否已有该商品
    const 已有 = 购物车.find(x => x.id === id);
    // 如果已有，数量+1；如果没有，添加到购物车，数量初始化为1
    if (已有) 已有.数量++;
    else 购物车.push({...p, 数量: 1});
    // 更新购物车数量显示
    更新购物车数量();
    // 弹出提示框：可修改提示文字（比如"添加成功！"）
    alert("已加入购物车！");
}

// 渲染商品列表：参数列表是要显示的商品数组
function 渲染商品(列表) {
    // 获取商品网格容器
    const 容器 = $("#商品容器");
    // 清空容器原有内容（避免重复渲染）
    容器.innerHTML = "";
    // 遍历商品列表，逐个创建商品卡片
    列表.forEach(p => {
        // 创建div元素作为商品卡片
        const div = document.createElement('div');
        // 添加商品卡片样式类
        div.className = '商品卡片';
        // 设置商品卡片HTML内容：图片/名称/价格/加入购物车按钮
        div.innerHTML = `
            <!-- 商品图片：src是图片路径，onerror是图片加载失败时显示占位图，text=${p.名称}可改占位图文字 -->
            <img src="${p.图片}" alt="${p.名称}" onerror="this.src='https://via.placeholder.com/300x180/e74c3c/fff?text=${p.名称}'">
            <!-- 商品名称 -->
            <h3>${p.名称}</h3>
            <!-- 商品价格 -->
            <p class="价格">¥${p.价格}</p>
            <!-- 加入购物车按钮：点击执行添加到购物车，参数是商品ID -->
            <button class="加入购物车按钮" onclick="添加到购物车(${p.id})">加入购物车</button>
        `;
        // 将商品卡片添加到容器中
        容器.appendChild(div);
    });
}

// 筛选商品：参数cat是分类值（all/electronics/clothing/home/food）
function 筛选(cat) {
    // 移除所有分类按钮的激活状态
    $$('.分类区 button').forEach(b => b.classList.remove('激活'));
    // 给当前点击的按钮添加激活状态
    event.target.classList.add('激活');
    // 筛选商品：all显示全部，否则显示对应分类的商品
    const 列表 = cat === 'all' ? 商品数据 : 商品数据.filter(p => p.分类 === cat);
    // 渲染筛选后的商品列表
    渲染商品(列表);
}

// 搜索商品：根据输入框的关键词筛选商品
function 搜索() {
    // 获取搜索输入框的内容，转小写并去除首尾空格
    const kw = $("#搜索输入").value.trim().toLowerCase();
    // 筛选商品：名称包含关键词（不区分大小写）
    const 结果 = 商品数据.filter(p => p.名称.toLowerCase().includes(kw));
    // 渲染搜索结果
    渲染商品(结果);
}

// 切换轮播图：参数n是轮播图索引（0/1/2）
function 切换轮播(n) {
    // 更新当前轮播索引
    当前轮播 = n;
    // 移动轮播图：translateX(-n*100%) 显示第n张
    $(".轮播图").style.transform = `translateX(-${n * 100}%)`;
    // 更新指示点激活状态：对应索引的指示点激活
    $$('.指示点').forEach((d, i) => d.classList.toggle('激活', i === n));
}

// 启动自动轮播：每隔5秒切换下一张
function 启动轮播() {
    const 轮播总数 = 3; // 明确指定轮播总数
    setInterval(() => {
        // 轮播索引+1，超过2则回到0（3张轮播图），轮播图数量变化时需改轮播总数
        当前轮播 = (当前轮播 + 1) % 轮播总数;
        // 切换到下一张轮播图
        切换轮播(当前轮播);
    }, 3000);
}

// 显示首页内容：动态生成首页的HTML结构
function 显示首页() {
    // 设置页面容器的HTML内容
    $("#页面容器").innerHTML = `
        <div class="容器">
            <!-- 搜索区域 -->
            <div class="搜索区">
                <div class="搜索框">
                    <!-- 搜索输入框：placeholder是提示文字，可修改 -->
                    <input type="text" id="搜索输入" placeholder="输入商品名称搜索...">
                    <!-- 搜索按钮：点击执行搜索函数 -->
                    <button onclick="搜索()">搜索</button>
                </div>
            </div>
            
            <!-- 轮播图区域 -->
            <div class="轮播图容器">
                <div class="轮播图">
                    <!-- 轮播项1：background:url是图片路径，可改路径 -->
                    <div class="轮播项"><div class="轮播图片" style="background:url('images/banner1.jpg') center/cover;"></div></div>
                    <!-- 轮播项2：可改图片路径 -->
                    <div class="轮播项"><div class="轮播图片" style="background:url('images/banner2.jpg') center/cover;"></div></div>
                    <!-- 轮播项3：可改图片路径，增减轮播项时需同步修改轮播图宽度/索引逻辑 -->
                    <div class="轮播项"><div class="轮播图片" style="background:url('images/sofa.jpg') center/cover;"></div></div>
                </div>
                <!-- 轮播指示点：点击切换对应轮播图 -->
                <div class="轮播指示点">
                    <span class="指示点 激活" onclick="切换轮播(0)"></span> <!-- 指示点1：对应轮播图0 -->
                    <span class="指示点" onclick="切换轮播(1)"></span>       <!-- 指示点2：对应轮播图1 -->
                    <span class="指示点" onclick="切换轮播(2)"></span>       <!-- 指示点3：对应轮播图2 -->
                </div>
            </div>
            
            <!-- 分类按钮区域 -->
            <div class="分类区">
                <!-- 全部商品按钮：点击执行筛选，参数all -->
                <button class="激活" onclick="筛选('all')">全部商品</button>
                <!-- 电子产品按钮：点击执行筛选，参数electronics，可改按钮文字 -->
                <button onclick="筛选('electronics')">电子产品</button>
                <!-- 服装按钮：点击执行筛选，参数clothing，可改按钮文字 -->
                <button onclick="筛选('clothing')">服装</button>
                <!-- 家居用品按钮：点击执行筛选，参数home，可改按钮文字 -->
                <button onclick="筛选('home')">家居用品</button>
                <!-- 食品按钮：点击执行筛选，参数food，可改按钮文字 -->
                <button onclick="筛选('food')">食品</button>
            </div>
            
            <!-- 商品网格容器：由渲染商品函数填充 -->
            <div class="商品网格" id="商品容器"></div>
        </div>
    `;
    // 渲染全部商品列表
    渲染商品(商品数据);
    // 启动自动轮播
    启动轮播();
    // 更新购物车数量显示
    更新购物车数量();
}

// 修改购物车商品数量：参数id是商品ID，变化是+1/-1
function 修改数量(id, 变化) {
    // 根据ID查找购物车中的商品
    const item = 购物车.find(i => i.id === id);
    // 如果找到该商品
    if (item) {
        // 数量增减
        item.数量 += 变化;
        // 如果数量<=0，从购物车中删除该商品
        if (item.数量 <= 0) {
            购物车 = 购物车.filter(i => i.id !== id);
        }
        // 更新购物车数量显示
        更新购物车数量();
        // 重新显示购物车（刷新界面）
        显示购物车();
    }
}

// 删除购物车商品：参数id是商品ID
function 删除商品(id) {
    // 过滤掉要删除的商品，重新赋值给购物车
    购物车 = 购物车.filter(i => i.id !== id);
    // 更新购物车数量显示
    更新购物车数量();
    // 重新显示购物车（刷新界面）
    显示购物车();
}

// 结算购物车：处理结算逻辑
function 结算购物车() {
    // 如果购物车为空，弹出提示
    if (购物车.length === 0) {
        // 提示文字可修改
        alert("购物车是空的，请先添加商品！");
        return; // 终止函数执行
    }
    
    // 计算总价：遍历购物车，累加 价格*数量
    const 总价 = 购物车.reduce((s, i) => s + i.价格 * i.数量, 0);
    // 弹出确认框：显示总价，确认是否结算，可修改提示文字
    const 确认 = confirm(`确认结算？总金额：¥${总价}\n\n确定要购买这些商品吗？`);
    
    // 如果用户确认结算
    if (确认) {
        // 实际项目中这里会调用支付接口/跳转到支付页面，本例仅弹出提示
        alert("结算成功！订单已提交，我们将尽快为您处理。"); // 提示文字可修改
        
        // 清空购物车
        购物车 = [];
        // 更新购物车数量显示
        更新购物车数量();
        // 重新显示购物车（刷新界面）
        显示购物车();
    }
}

// 显示购物车内容：动态生成购物车的HTML结构
function 显示购物车() {
    // 计算总价
    const 总价 = 购物车.reduce((s, i) => s + i.价格 * i.数量, 0);
    // 计算总商品数
    const 商品数量 = 购物车.reduce((s, i) => s + i.数量, 0);
    
    // 设置页面容器的HTML内容
    $("#页面容器").innerHTML = `
        <div class="容器">
            <div class="购物车容器">
                <!-- 购物车标题：可修改文字 -->
                <h2 class="购物车标题">我的购物车</h2>
                
                <!-- 购物车为空时显示提示，否则显示商品列表 -->
                ${购物车.length === 0 ? 
                    // 空购物车提示文字：可修改
                    '<p style="text-align:center;padding:3rem;color:#999;font-size:1.1rem;">购物车空空如也，快去选购吧～</p>' : 
                    // 购物车有商品时，遍历生成每个商品项
                    购物车.map(item => `
                        <div class="购物车项">
                            <!-- 商品图片：src是图片路径，onerror是占位图 -->
                            <img src="${item.图片}" alt="${item.名称}" onerror="this.src='https://via.placeholder.com/100'">
                            <!-- 商品信息：名称+价格 -->
                            <div class="购物车信息">
                                <h3>${item.名称}</h3>
                                <p class="购物车价格">¥${item.价格}</p>
                            </div>
                            <!-- 操作按钮：减数量/显示数量/加数量/删除 -->
                            <div class="购物车操作">
                                <button class="数量按钮" onclick="修改数量(${item.id}, -1)">-</button> <!-- 减数量：参数是商品ID和-1 -->
                                <span class="商品数量">${item.数量}</span> <!-- 显示当前数量 -->
                                <button class="数量按钮" onclick="修改数量(${item.id}, 1)">+</button>  <!-- 加数量：参数是商品ID和+1 -->
                                <button class="删除按钮" onclick="删除商品(${item.id})">删除</button>    <!-- 删除商品：参数是商品ID -->
                            </div>
                        </div>
                    `).join('') // 将数组转为字符串
                }
                
                <!-- 购物车有商品时显示总计和结算按钮 -->
                ${购物车.length > 0 ? `
                    <div class="购物车总计">
                        <div class="总计信息">
                            <div>
                                <!-- 总商品数提示：可修改文字 -->
                                <div style="font-size:0.9rem;color:#666;">共 ${商品数量} 件商品</div>
                                <!-- 总计金额 -->
                                <div class="总计金额">总计：¥${总价}</div>
                            </div>
                        </div>
                        <!-- 结算按钮：点击执行结算函数，可修改按钮文字 -->
                        <button class="结算按钮" onclick="结算购物车()">立即结算</button>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    // 更新购物车数量显示
    更新购物车数量();
}

// 页面加载完成后执行：确保DOM加载完毕再显示首页，避免报错
document.addEventListener('DOMContentLoaded', function() {
    // 显示首页内容
    显示首页();
});