---
title: lattice格密码
date: 2025-02-28 23:45:27
tags: 密码学
mathjax: true
---

# 引入
以下内容基本可以看作《An Introduction to mathematical cryptography》里格密码部分的中文精简版（

在进入正题之前，先讲两个例子（其实可以跳过）

## 例一、某种一致的公钥加密系统
( A congruential public key cryptosystem )

Bob 要给 Alice 发送信息，假设他们按如下规则进行通信：

1.  Alice 随便选三个正整数 $ q,f,g (f< \sqrt{q/2} ,\sqrt{q/4} <g< \sqrt{q/2} ,gcd(f,g)=1 ) $ ，其中 q 是公开的，f,g 是私密的
2.  Alice 计算 $ h \equiv f^{-1}g \pmod q $ 得到 h 作为公钥
3.  Bob 想要把明文 m 发送给 Alice ，随机选了一个整数 r ，满足 $ 0< m < \sqrt{q/4},0< r< \sqrt{q/2} $
4.  Bob 计算 $ e \equiv rh+m \pmod q ,0< e< q $，得到密文 e 并把 e 发送给 Alice
5.  Alice 收到 e 后计算 $ a \equiv fe \pmod q,0< a< q ,$
    $ b \equiv f^{-1}a \pmod g,0< b< g,f^{-1}f \equiv 1 \pmod g $ ,得到的 b 就等于 m，解密结束

<details >
<summary>点击看证明过程</summary>
<div >

$ a \equiv fe \equiv f(rh+m) \equiv frf^{-1}g+fm \equiv rg+fm \pmod q $

而由已知的数据范围有：$ rg+fm< \sqrt{\frac{q}{2}}\sqrt{\frac{q}{2}}+ \sqrt{\frac{q}{2}}\sqrt{\frac{q}{4}}< q $
而 $ 0< a< q $
则 $ a=rg+fm $
$ b \equiv f^{-1}a \equiv f^{-1}(rg+fm) \equiv m \pmod g ,0< b< g $
又因为 $ m< \sqrt{q/4}< g $ ，可以得出 b = m

>以上证明了为何 b = m ，下面我试图从发明这个算法的角度思考
>
> 首先它肯定是希望通过**同余**来隐藏原信息，也就是加密方借助取模环境下的运算让明文的面目模糊化，解密方再用已经知道的一些参数把密文还原
> 
> 假设明文是 m ，在模 q 情景中打算用一种**公钥加密，私钥解密**的方式设计这个加密系统
> 那么肯定要存在一个公钥 h ，并用 h 对 m 进行一些运算上的处理
> 为了使这个系统更复杂更难以被破解，于是引入一个**随机数** r 参与到对 m 的运算中
> 
> 现在有了三个数：m , h , r ，然后可以随意设计它们之间怎样进行加减乘除甚至乘方
> 不过得注意，应该把明文 m 和随机数 r 的运算区分开，不能混在一起，不然解密方只能得到这两个数的混合产物
> 比如 $ e \equiv h(m+r) \pmod q 或者e \equiv h+mr \pmod q $，
> 这样最后哪怕得出了结果 m+r 或 mr ，也是无法把 m 分离出来的
> 
> 这样一来，很容易想到这样设计： $ e \equiv hm+r \pmod q $ 或 $ e \equiv hr+m \pmod q $
> 再考虑到，解密方解密数据的方式是使用能“抵消”公钥的私钥 f 对密文进行运算，在这个情景下，暂且把这个运算当作是作乘法
> 对于前一种设计，h 可以被 f “抵消”掉，而 r 却不能，所以我就简单粗暴地把这个方案 pass 了
> 而后一种设计，看起来的确可以只把 m 给留下，所以就采用这个方案了
> 
> 既然前面对于解密运算定的是作乘法，那么为了除掉随机数 r ，
> $ f(hr+m) \pmod q $ 中的 fh 一项一定能被约掉
> 如果让我自己来构想的话，大概就直接简单地把 fh 设置成 q 的倍数了
> 但本例中却是把 fh 设置成了私钥 g 的倍数，
> 即 $ fhr+fm \equiv kg+fm \equiv fm \pmod g $ ，f 和 g 对于解密方是已知的，自然就能求出 f 的逆元解出 m 
> 
>当然，上面过程中有些地方相当于直接忽略了取模，但通过控制数据范围，能够实现把同余符号当作等号，就如上上面证明过程里写的那样
</div >
</details >

从攻击者 Eve 的角度看这个过程，能发现解密的关键在于 f 和 g
已知 h 和 q ，只需要凑出一对 F 和 G 满足 $ Fh \equiv G \pmod q ,F= \mathcal{O}(\sqrt{q}),G = \mathcal{O}(\sqrt{q})$
即 $ Fh=G+qR ,R \in Z $
看着很像线性代数里的东西，用另一种形式来写就是
$ F(1,h)-R(0,q)=(F,G) $，其中两个向量是已知的， 
$ \mathbf{v_1}=(1,h), \mathbf{v_2}=(0,q) $

此时，问题就变成了在向量集合 $ L= \lbrace a_1\mathbf{v_1}+a_2\mathbf{v_2} :a_1,a_2 \in \mathbb{Z} \rbrace $ 中找一个非零向量
即找 v1 和 v2 的整数线性组合
这个 L 就是一个二维的格

## 例二、子集和问题，背包密码系统
( Subset-sum problems and knapsack cryptosystems )

**子集和问题**，顾名思义，和集合子集中的元素和有关

给定一个集合 $ (M_1,M_2,...,M_n),M_i \in N^+ $ 
要求找出它的一个子集，使得子集内的整数和为 S

相当于求一个二进制数转化成的向量 $ x=(x_1,x_2,...,x_n),x_i =1 或 0 $ ，
使得 $ S=\sum^n_{i=1}x_iM_i $

把 x 看作明文，把 S 看作密文，这就是一个粗糙的加密机制了
但是问题是解密方能获取的信息攻击方也能获取，这下敌我不分了
而且如果想要把原信息解出来，通过遍历所有的 n 长度的二进制向量效率太低，时间复杂度 $ \mathcal{O}(2^n) $

有一个巧妙的方法可以降低时间复杂度
用两个列表表示 x 的前半部分和后半部分数字的集合：
 $ \mathbf{I} \in \lbrace i:1 \le i \le \frac{1}{2}n \rbrace ,\mathbf{J} \in \lbrace j:\frac{1}{2}n \le j \le n \rbrace $
预先计算 $ A_{\mathbf{I}}=\sum_{i \in \mathbf{I}}M_i,B_{\mathbf{J}}=S-\sum_{j \in \mathbf{J}}M_j $
则问题转化成了找到一组 $ \mathbf{I_0},\mathbf{J_0} 使得 A_{\mathbf{I_0}}=B_{\mathbf{J_0}},S=\sum_{i \in \mathbf{I_0}}M_i+\sum_{j \in \mathbf{J_0}}M_j $
现在遍历的时间复杂度降到了 $ \mathcal{O}(2^{n/2}) $
>这种把数据砍一半再**归并**的思想，常见于多种算法和数据结构，如**快速排序**、**线段树**等等

现在再来解决另一个问题：怎样使得只有解密方才能轻松解密呢？

定义一种**爆炸性增长的数列 r**，使得
$ \mathbf{r}=(r_1,r_2,...,r_n),r_{i+1}> 2r_i ,1 \le i \le n-1 $
所以 $ r_k> r_{k-1}+...+r_2+r_1 ,2 \le k \le n $

<details>
<summary>证明过程</summary>
<div>

使用**数学归纳**法

k=2 时，$ r_2 \ge 2r_1> r_1 $，成立
k>2 时，假设 $ r_{k-1}>r_{k-2}+...r_1 $
则 $ r_k \ge 2r_{k-1}> r_{k-1}+r_{k-2}+...+r_1 $，也成立
故 $ r_k > r_{k-1}+...+r_1,2 \le k \le n $

</div>
</details>

用 ( M , S ) 构造一个子集和问题，其中 M 是一个爆炸性增长的数列
解密方案如下：
```python
for i in range(n):
    if S >= M[i]:
        x[i]=1
        S-=M[i]
    else:
        x[i]=0
```
经过调整后的方案如下：
Bob 要和 Alice 发信息，他们按如下规则通信：
1. Alice 选出一个爆炸性增长的数列 $ \mathbf{r}=(r_1,...,r_n) $
    以及数 $ A,B,B>2r_n,gcd(A,B)=1 $
2. Alice 计算出 $ M_i = Ar_i \pmod B ,1 \le i \le n $
    这个 $ M=(M_1,...,M_n) $ 即为公钥
3. Bob 把明文转化成二进制得到 x ，计算 $ S=x · M $ 作为密文并发送给 Alice
4. Alice 首先计算 $ S' \equiv A^{-1}S \equiv x·r \pmod B $ ，
    再使用子集和问题的解法解出 x

像这样基于子集和问题的密码系统就叫做**子集和密码系统**或者**背包密码系统**
>话说背包密码系统这个名字总是让我想起算法里的**0-1背包**，
> 感觉这两者研究的问题其实差不多

用向量来表示的话，就能看出这种问题是怎么和格联系起来的了
假设数 S 和集合 $ M=(m_1,...,m_n) $ 构成一个子集和问题
