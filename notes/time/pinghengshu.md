---
title: 平衡树
date: 2023-05-27 17:22:45
tags: 算法
mathjax: true
---

## 一点优化

### 前言

[洛谷P1908](https://www.luogu.com.cn/problem/P1908)

这本来不是一道用平衡树做的题，

但是毕竟最近在学平衡树，就想用这个没人用的方法试一试

Treap 模板一套奉上，然后不出意料地超时……

为了过这个题，我把 Treap 做了一定改进

### 思路

传统方法里，为了避免左右子树大小悬殊，引进了 优先度 这个东西

但是用完全随机的方式赋予优先度这个事，总感觉不太靠谱……

（ 万一你一下子随机出一条链？！）

再来考虑维护平衡树的意义就在于： 

避免左右两子树一长一短，退化成链

#### 所以为何不直接靠左右子树的 size 判断需不需要旋转呢？

基本思路就是看哪棵子树节点太多，打破了平衡，就往哪边旋

改了之后比原先的能快一些，对于这个题肯定是够用的了

```cpp

#include<bits/stdc++.h>
using namespace std;
#define LL long long
#define INF 1000000000
#define N 1000010
int ch[N][2],val[N],size[N],cnt[N],tot,root;
int build(int v){
	val[++tot]=v;
	cnt[tot]=1;
	size[tot]=1;
    //不再需要优先度啦，还可以节省点空间
	return tot;
}
void pushup(int id){
	size[id]=size[ch[id][0]]+size[ch[id][1]]+cnt[id];
}
void rotate(int &id,int d){
	int temp=ch[id][d^1];
	ch[id][d^1]=ch[temp][d];
	ch[temp][d]=id;
	id=temp;
	pushup(ch[id][d]);pushup(id);
}
//判断 id 是否需要向 d 方向旋转
bool check_rotate(int id,int d){
	int root2=ch[id][d^1];//旋之后的新根节点
	int s1=size[root2]-size[ch[id][d]];
    //旋之前的两棵子树节点数之差
	int s2=size[ch[root2][d^1]];
	s2=size[id]-cnt[root]-s2;
    //旋之后的两棵新子树节点数之差
	if(abs(s2)<abs(s1))	return true;
    //维护两棵子树节点数大致相同
	return false;
}
void insert(int &id,int v){
	if(!id){id=build(v);return;}
	if(v==val[id])	cnt[id]++;
	else{
		int d=(v<val[id])?0:1;
		insert(ch[id][d],v);
		if(check_rotate(id,d^1))	rotate(id,d^1);
	}pushup(id);
}
int get_rank(int id,int v){
	if(!id)	return 0;
	if(v==val[id])	return size[ch[id][0]]+1;
	if(v<val[id])	return get_rank(ch[id][0],v);
	return get_rank(ch[id][1],v)+size[ch[id][0]]+cnt[id];	
}
int main(){
	root=build(-INF),ch[root][1]=build(INF);
	pushup(root);
	int n;cin>>n;
	int a[n+1];LL ans=0;
	for(int i=1;i<=n;i++)	scanf("%d",&a[i]);
	for(int i=n;i;i--){
		insert(root,a[i]);
		ans+=get_rank(root,a[i])-2;
        //a[i]的排名为get_rank(root,a[i])-1
        //比a[i]小的数的个数为 排名数-1
	}
	printf("%lld",ans);
	return 0;
}

```
