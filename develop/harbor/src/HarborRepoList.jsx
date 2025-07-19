import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Input, Spin, message, Empty } from 'antd';
import axios from 'axios';

const { Search } = Input;
const HARBOR_API = 'http://mingpower.cn:8866/api/v2.0/projects'; // 替换为你的Harbor API地址

const HarborRepoList = () => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRepos = async (searchVal = '') => {
    setLoading(true);
    try {
      const res = await axios.get(HARBOR_API, {
        params: searchVal ? { name: searchVal } : {},
        auth: {
          username: 'your-username', // Harbor用户名
          password: 'your-password', // Harbor密码
        },
      });
      setRepos(res.data);
    } catch (err) {
      message.error('获取仓库列表失败');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRepos();
  }, []);

  return (
    <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
      <h2 style={{ marginBottom: 24 }}>Harbor 仓库卡片展示</h2>
      <Search
        placeholder="输入项目名称搜索"
        enterButton="搜索"
        onSearch={val => fetchRepos(val)}
        style={{ width: 320, marginBottom: 32 }}
      />
      <Spin spinning={loading}>
        <Row gutter={[24, 24]}>
          {(!repos || repos.length === 0) && !loading ? (
            <Col span={24} style={{ textAlign: 'center' }}>
              <Empty description="暂无数据" />
            </Col>
          ) : (
            repos.map(repo => (
              <Col key={repo.project_id} xs={24} sm={12} md={8} lg={6}>
                <Card
                  title={repo.name}
                  bordered
                  style={{ minHeight: 180, borderRadius: 10, background: '#fff', boxShadow: '0 2px 8px #f0f1f2' }}
                >
                  <p>公开: {repo.public ? '是' : '否'}</p>
                  <p>创建时间: {repo.creation_time}</p>
                  <p>ID: {repo.project_id}</p>
                </Card>
              </Col>
            ))
          )}
        </Row>
      </Spin>
    </div>
  );
};

export default HarborRepoList;
