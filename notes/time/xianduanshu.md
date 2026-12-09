---
title: 线段树
date: 2023-02-28 17:13:52
tags: 算法
mathjax: true
---

用于记录一个蒟蒻学习线段树的历程

# 线段树
------------
### 一种高效但毒瘤的数据结构

~~高效不指手写代码~~

比树状数组、ST数组适用范围更广，基本上这俩能用的地方线段树都能用

但线段树为何没有大行其道呢？

因为它太难写了……

~~代码又长又冗杂像我这样的蒟蒻肯定是避之不及了~~

### 最简单的一种修改线段树

[洛谷P3372](https://www.luogu.com.cn/problem/P3372)

```cpp
#include<bits/stdc++.h>
#define ll unsigned long long
#define N 1000001
using namespace std;
ll a[N],t[N<<2],tag[N<<2];
//快读 
ll read(){
	ll r=0;char c=getchar();
	while(!isdigit(c))	c=getchar();
	while(isdigit(c))	
		r=(r<<1)+(r<<3)+c-'0',c=getchar();
	return r;
}
//建树 
void build(ll k,ll l,ll r){
	if(l==r){
		t[k]=a[l];return;
	}ll mid=l+(r-l>>1);
	build(k<<1,l,mid);
	build(k<<1|1,mid+1,r);
	t[k]=t[k<<1]+t[k<<1|1];
}
//tag下传 
void pushdown(ll k,ll l,ll r){
	ll mid=l+(r-l>>1);
	t[k<<1]+=tag[k]*(mid-l+1);
	t[k<<1|1]+=tag[k]*(r-mid);
	tag[k<<1]+=tag[k];
	tag[k<<1|1]+=tag[k];
	tag[k]=0;
}
//更改数据 
void add(ll k,ll l,ll r,ll x,ll y,ll v){
	if(l>y||r<x)	return;
	if(l>=x&&r<=y){
		t[k]+=v*(r-l+1);
		tag[k]+=v;
		return;
	}pushdown(k,l,r);
	ll mid=l+(r-l>>1);
	add(k<<1,l,mid,x,y,v);
	add(k<<1|1,mid+1,r,x,y,v);
	t[k]=t[k<<1]+t[k<<1|1];
}
//查询数据 
ll query(ll k,ll l,ll r,ll x,ll y){
	if(l>y||r<x)	return 0;
	if(l>=x&&r<=y)	return t[k];
	ll mid=l+(r-l>>1);
	if(tag[k])	pushdown(k,l,r);
	return query(k<<1,l,mid,x,y)+query(k<<1|1,mid+1,r,x,y);
}

int main(){
	ll n,m,o,x,y,v;n=read();m=read();
	for(int i=1;i<=n;i++)	a[i]=read();
	build(1,1,n);
	while(m--){
		o=read();x=read();y=read();
		if(o==1){
			v=read();add(1,1,n,x,y,v);
		}else printf("%lld\n",query(1,1,n,x,y));
	}
	return 0;
}
```
#### 从各路神仙那学来的小技巧
* 不写 ( l + r ) / 2，改用 l + ( r - l ) >> 1

两者等价，但在数据范围很大的情况下，( l + r ) 可能超出范围；
同时（>>）位运算比（/）除法运算更快
* 不写 （k * 2 + 1），改用（k << 1 | 1）

同样是位运算更快的道理

### ~~没有最简单只有更简单~~

[洛谷P9343](https://www.luogu.com.cn/problem/P9343?contestId=97568)

乍一看：哦，这题我会！

不就是 lazy_tag 吗,于是开始累死累活地码模板……

其实这题不需要记录每一杯上具体的结果，只需要知道是否大于0就行了

所以线段树上存的是这个区间上已经被贴过了的酒杯有多少个

这样一下子就省了不知多少……

* 用 memset 直接清零线段树会超时，所以 build 还是不能省

```cpp
#include<bits/stdc++.h>
using namespace std;
#define N 200010
int st[N<<2],n,m,o,x;
void build(int k,int l,int r){
	st[k]=0;
	if(l==r)	return;
	int mid=(l+r)>>1;
	build(k<<1,l,mid);
	build(k<<1|1,mid+1,r);
}
void add(int k,int l,int r,int x,int y){
	if(l>y||r<x)	return;
	if(st[k]==r-l+1)	return;
	if(l>=x&&r<=y){
		st[k]=r-l+1;
		return;
	}int mid=(l+r)>>1;
	add(k<<1,l,mid,x,y);
	add(k<<1|1,mid+1,r,x,y);
	st[k]=st[k<<1]+st[k<<1|1];
}
int main(){
	int t;cin>>t;
	while(t--){
		scanf("%d%d",&n,&m);
		build(1,1,n);
		int flag=1;
		for(int i=1;i<=m;i++){
			scanf("%d%d",&o,&x);
			if(o==1)	add(1,1,n,x,x);
			else add(1,1,n,1,x-1),add(1,1,n,x+1,n);
			if(flag&&st[1]==n)	printf("%d\n",i),flag=0;
		}if(flag)	printf("-1\n");
	}
	return 0;
}
```


### 更复杂一点的线段树
------------



[洛谷P3373](https://www.luogu.com.cn/problem/P3373)

（这道题也太折磨人了……）

除了加法还要添个乘法运算，tag肯定是不够啦

再给乘法用另一个tag，我这里叫它tag2
#### 关于为什么要先乘后加

* 先加后乘的回合：

```cpp

//pushdown时
t[k<<1]=((t[k<<1]+tag[k]*(mid-l+1))*tag2[k])%p;

//乘法操作时
tag2[k]=(tag2[k]*v)%p;

//加法操作时
tag[k]=(tag[k]+v/tag2[k])%p;	

```

改加数时就碰到分数这一大难题

* 先乘后加的回合：

```cpp

//pushdown时
t[k<<1]=(t[k<<1]*tag2[k]+tag[k]*(mid-l+1))%p;

//乘法操作时
tag2[k]=(tag2[k]*v)%p;
tag[k]=(tag[k]*v)%p;

//加法操作时
tag[k]=(tag[k]+v)%p;

```
没了小数的纠缠看起来舒服多了~


------------

```cpp
#include<bits/stdc++.h>
#define ll long long
#define N 1000001
using namespace std;
ll a[N],t[N<<2],tag[N<<2],tag2[N<<2];int p;
void build(ll k,ll l,ll r){
	tag2[k]=1;
	if(l==r){
		t[k]=a[l]%p;return;
	}ll mid=l+(r-l>>1);
	build(k<<1,l,mid);
	build(k<<1|1,mid+1,r);
	t[k]=(t[k<<1]+t[k<<1|1])%p;
}
void pushdown(ll k,ll l,ll r){
	ll mid=l+(r-l>>1);
	t[k<<1]=(t[k<<1]*tag2[k]+tag[k]*(mid-l+1))%p;
	t[k<<1|1]=(t[k<<1|1]*tag2[k]+tag[k]*(r-mid))%p;
	tag[k<<1]=(tag2[k]*tag[k<<1]+tag[k])%p;
	tag[k<<1|1]=(tag2[k]*tag[k<<1|1]+tag[k])%p;
	tag2[k<<1]=(tag2[k]*tag2[k<<1])%p;
	tag2[k<<1|1]=(tag2[k]*tag2[k<<1|1])%p;
	tag[k]=0;tag2[k]=1;
}
void add(ll k,ll l,ll r,ll x,ll y,ll v){
	if(l>y||r<x)	return;
	if(l>=x&&r<=y){
		t[k]=(t[k]+v*(r-l+1))%p;
		tag[k]=(tag[k]+v)%p;
		return;
	}pushdown(k,l,r);
	ll mid=l+(r-l>>1);
	add(k<<1,l,mid,x,y,v);
	add(k<<1|1,mid+1,r,x,y,v);
	t[k]=(t[k<<1]+t[k<<1|1])%p;
}
void mul(ll k,ll l,ll r,ll x,ll y,ll v){
	if(l>y||r<x)	return;
	if(l>=x&&r<=y){
		t[k]=(t[k]*v)%p;
		tag[k]=(tag[k]*v)%p;
		tag2[k]=(tag2[k]*v)%p;
		return;
	}pushdown(k,l,r);
	ll mid=l+(r-l>>1);
	mul(k<<1,l,mid,x,y,v);
	mul(k<<1|1,mid+1,r,x,y,v);
	t[k]=(t[k<<1]+t[k<<1|1])%p;
}
ll query(ll k,ll l,ll r,ll x,ll y){
	if(l>y||r<x)	return 0;
	if(l>=x&&r<=y)	return t[k];
	ll mid=l+(r-l>>1);
	pushdown(k,l,r);
	return (query(k<<1,l,mid,x,y)+query(k<<1|1,mid+1,r,x,y))%p;
}

int main(){
	ll n,m,o,x,y,v;
	scanf("%lld%lld%lld",&n,&m,&p);
	for(int i=1;i<=n;i++)	scanf("%lld",&a[i]);
	build(1,1,n);
	while(m--){
		scanf("%lld%lld%lld",&o,&x,&y);
		if(o==1){
			scanf("%lld",&v);mul(1,1,n,x,y,v);
		}else if(o==2){
			scanf("%lld",&v);add(1,1,n,x,y,v);
		}else printf("%lld\n",query(1,1,n,x,y));
	}
	return 0;
}
```
把快读部分删掉了~~因为我懒得写~~，反正scanf也够用了

本来觉得只需要把线段树1改一改就行了，但是没想到改了几天才过……~~这就是不看重细节的下场~~

------------

#### 一点牢骚（警钟长鸣  引以为戒）:
写代码的时候想顺便简单优化一下，于是
```cpp
ll query(ll k,ll l,ll r,ll x,ll y){
	if(l>y||r<x)	return 0;
	if(l>=x&&r<=y)	return t[k];
	ll mid=l+(r-l>>1);
	if(tag[k]||tag2[k]>1)	//加了个条件，避免做了太多无用的pushdown	
    	pushdown(k,l,r);	
	return (query(k<<1,l,mid,x,y)+query(k<<1|1,mid+1,r,x,y))%p;
}
```
结果后来调了几天都WA也没发现问题在哪
最后突然看到题目里
##### 只说了k是整数
这才后知后觉我当时想都没想就认为k都是正整数了……
