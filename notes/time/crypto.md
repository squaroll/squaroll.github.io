---
title: 密码学初识
date: 2024-09-11 15:54:40
tags: 算法
mathjax: true
---

现在再看之前写的东西感觉太抓马了orz
所以这篇就重写了

~~先来学点英语~~

Password 口令
也就是平时登录账号时候输入的那个密码

Cipher/Cypher 密码
>这两个词好像只有美式/英式的区别？

Crypto 加密
Cryptology 密码学的统称
它分为**Cryptography** （通常所说的密码学，也是本文主要要写的东西）
和 **Cryptanalysis** （密码分析学）
前者研究加密，后者研究怎么破解密码，一守一攻，
它们相互对抗的过程中也在相互促进，可成永动机（

老师上课强调最多的就是 **信息系统安全基本属性CIA**
**Confidentiality** （机密性）**Integrity** （完整性）**Avaliabilty**（可用性）
不过他也说一般不考虑最后这个（

## 密码的分类
复杂的类别我打算另开文章写

### Symmetric Ciphers  对称加密
“对称”意为加密和解密这两个过程的对称——加密和解密用同一套密钥

#### Substitution Ciphers 替换加密

**Caesar Cipher 凯撒密码**
最著名的移位密码

把各个字母往后移就加密完了，连小学生都能发明出来（

放两个我在学校网安宣传周活动里看到的凯撒密码：
1.Txkdufkvrxk
2.Ufafxk
瞪眼法对我来说太难了，所以当即写了个程序

```cpp
#include<bits/stdc++.h>
using namespace std;
int main(){
    string a;cin>>a;
    for(int i=0;i<26;i++){
        for(int j=0;j<a.length();j++){
            if(a[j]>='a') cout<<(char)('a'+(a[i]-'a'+i)%26);
            else cout<<(char)('A'+(a[i]-'A'+i)%26);
        }cout<<endl;
    }
    return 0;
}
```
解出来是Wangxinyuan和Xidian

**Vigenere Cipher 维吉尼亚密码**
凯撒密码的进阶版


**Rotor Machines 转轮密码机**
前面提到的还处在古典密码的范畴，而这种密码将密码学带到了一个新的高度，成为古典密码与现代密码学的分界线
（在人们试图破解它的过程中，首次（？）使用了数学知识）

上世纪20年代出现了这种结合了电气和机械的加密装置
最早的应该是Hebern Machine？
最出名的肯定是 Enigma 了，详见另一篇blog

#### 分组密码
**AES （Advanced Encryption Standard）高级加密标准**
**DES （Data Encryption Standard）数据加密标准**
（~~真的可以取这种名字吗~~）
**SM4** 国密算法，我国特有
SM表示“商密”~~，不是其他的什么东西~~

#### 序列密码
**RC4** "Rivest Cypher 4"的缩写，Rivest是它的发明者

#### 哈希函数
**SHA系列** Secure Hash Algorithm，安全散列算法
**SM3** 也是我国特有

### Asymmetric Ciphers  非对称加密
和对称加密相对，“非对称”指的就是加密和解密用的是不同的密钥

#### RSA
典

#### 其他的听都没听说过（

## 密码学的发展
**时间节点**：
* 远古时期（？）到1949年被划分为 **古典密码时期**，这个时期的密码还只停留在语言的层面上，常见的有对字符的置换、代换、轮换等等

* 1949后到1976年属于**近代密码时期**，大概是两次世界大战的缘故，密码学发展迅猛，密码破译难度大幅增加

* 以Diffie-Hellman协议为起始点至今，属于**现代密码学时期**，现在的以公钥密码为代表，面向通信以及计算
~~（其实我不知道什么是Diffie-Hellman）~~



到了现代，密码学已经和数学分不开了，
为了尽可能地使密码难以被破解，一般都会将密码基于某个**数学困难问题**
而 数学困难问题 就是直到目前世界上仍没有出现一个有效的解决方案的问题

例如**大整数分解，离散对数，双线性对，格**等等
（按我个人的理解就是都是NP类问题？）

其中，前两个可能会被量子算法攻破，所以都说RSA迟早会die（

### 现代密码学发展分支
（水平有限，直接抄ppt了）
#### 公钥加密
**动机**：在对称加密应用中，双方需要提前预设好相同的密钥。能不能在双方无协商好的密钥的前提下，完成保密通信？
**起源**：Whitfield Diffie, Martin E. Hellman, New Directions in Cryptography, IEEE
Transactions on Information Theory, Vol. 22, No. 6, 1976.（图灵奖）
**能力**：用户的公钥公开、私钥秘密保存，加密者采用用户的公钥对数据加密而后传输对应的密文，只有私钥的拥有者能够解密数据

#### 数字签名
**动机**：能不能模拟日常生活中的签字？
**起源**：Rivest R L, Shamir A, Adleman L. A method for obtaining digital signatures and public-key 
cryptosystems[J]. Communications of the ACM, 1978, 21(2): 120-126.（图灵奖）
**能力**：用户的公钥公开、私钥秘密保存，用户采用其私钥对数据签名，任意验证者均可采用该用户公钥进行验证，确保是指定用户的签名

#### 秘密共享

#### 不经意传输

#### 可证明安全

#### 安全计算

#### 零知识证明

#### ORAM

## 香农定理
### 完善保密性

若对于 $ \forall m_0,m_1\in M(\left|m_0\right|=\left|m_1\right| ),\forall c \in C  $
有 $ Pr(E(k,m_0)=c)=Pr(E(k,m_1)=c) $
其中 $ k \in K $ 是随机的
则对称加密体制 ( E , D ) 是**完善保密**的

**攻击者获得密文，然而明文是等概率的，进而推测不出明文的信息**

设 ( E , D ) 是定义在 ( k , M , C ) 上的加密方案，如果它是完善保密的，则 $ \left| K \right| \geq \left| M \right| $

如果一个加密体制具有完善保密性，那么密钥数量至少要和明文数量一样多

但是问题来了，如果要将一个长度为M的文件发送出去，需要至少M长度的密钥K加密才能满足完善加密性，而要把这个密钥K发送给对方，又需要另外一个长度至少为M的密钥K'，而K'又需要另一个K''……

这样递归下去不就子子孙孙无穷尽了吗？
因此，在现实中是**不存在**真的完善保密的方案的

~~上述的都是老师ppt上的东西，详细内容我之后再另写~~

## 未完待续

感觉我这篇写完都能直接当大作业交上去了（