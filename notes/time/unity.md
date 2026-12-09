---
title: unity
date: 2025-02-28 23:45:13
tags: 开发
---
边做项目边学，边学边写博客

# 认识unity的界面
~~unity的下载安装很简单，所以就不写了~~

在unity hub中创建项目时，可以看到有很多选项，作为新手暂时就不去研究这些了，直接选个标准模板，2d或3d都行
这里先选个3d的看看


创建之后是这样的界面

![Unity 3D 编辑器界面](img/unity_0.png)


如图，常用的界面分别有
**Hierarchy**    显示当前游戏场景里面存放了哪些东西
**Scene**   显示场景，在这里调整游戏内物品的摆放
**Animator**    用于控制动画
**Game**    进入游戏后的视角，即摄像机视角
**Inspector**   编辑游戏对象的属性等
**Project** 存放资源文件，相当于仓库
**Console** 控制台，可以用来调试

## 导入资源
创建游戏对象的方式有很多

* 在**Hierarchy**界面按鼠标右键，然后选一个
* 把事先准备好的资源文件（比如人物建模，背景图像之类的）拖到**Project**，一般就存在Assets文件夹里，然后再从**Project**里拖到**Hierarchy**里
* 从资源商店里导入资源，再从**Project**里拖到**Hierarchy**里
>**从资源商店获取资源：**
> 顶栏里的windows -> Asset Store，登录后能找到很多免费的素材
> **导入资源：**
> 顶栏里的windows -> Package Manager，把顶栏左边的 Packages 选成 My Assets，找到资源后点击 import 导入


## 未完待续