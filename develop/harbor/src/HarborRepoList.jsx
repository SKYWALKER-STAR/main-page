import React, { useEffect, useState } from 'react';
import { CopyOutlined, GithubOutlined } from '@ant-design/icons';
import { Tooltip, notification } from 'antd';
import { Card, Row, Col, Input, Spin, message, Empty, Modal } from 'antd';
import axios from 'axios';

const { Search } = Input;
const HARBOR_API = 'https://mingpower.cn:8866/api/v2.0/projects'; // 替换为你的Harbor API地址

const HarborRepoList = () => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalCmd, setModalCmd] = useState('');
  const [inputVal, setInputVal] = useState('');

  const fetchRepos = async (searchVal = '') => {
    setLoading(true);
    try {
      const res = await axios.get(HARBOR_API, {
        params: searchVal ? { name: searchVal } : {},
        auth: {
          username: 'admin', // Harbor用户名
          password: '~E?h^pu%oc1', // Harbor密码
        },
      });
      setRepos(res.data);
    } catch (err) {
      message.error('获取仓库列表失败');
    }
    setLoading(false);
  };

  // 获取某个项目下的镜像仓库
  const fetchProjectRepos = async (projectName) => {
    setSelectedProject(projectName);
    setLoadingImages(true);
    try {
      const res = await axios.get(`https://mingpower.cn:8866/api/v2.0/projects/${projectName}/repositories`, {
        auth: {
          username: 'admin',
          password: '~E?h^pu%oc1',
        },
      });
      setImages(res.data);
    } catch (err) {
      setImages([]);
      message.error('获取镜像仓库失败');
    }
    setLoadingImages(false);
  };

  useEffect(() => {
    fetchRepos();
    // 设置tab标题和favicon
    document.title = 'minicloud';
    let favicon = document.querySelector("link[rel='icon']");
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }
    favicon.type = 'image/png';
    favicon.href = require('./images/cloud-up-f.png');
  }, []);

  return (
    <React.Fragment>
      {/* 顶部导航栏 */}
      <div style={{
        width: '100%',
        height: 60,
        background: '#184c3c',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 40px',
        boxSizing: 'border-box',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img src={require('./images/cloud-up-f.png')} alt="minicloud" style={{ width: 32, height: 32, marginRight: 12, verticalAlign: 'middle' }} />
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 22, letterSpacing: 1 }}>minicloud</span>
        </div>
        <a
          href="https://gitlab.com/richinfo-harbor"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: '#fff',
            background: 'rgba(255,255,255,0.08)',
            border: 'none',
            borderRadius: 20,
            padding: '8px 22px',
            fontSize: 17,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer',
            transition: 'background 0.2s',
            textDecoration: 'none',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
        >
          <GithubOutlined style={{ fontSize: 20, marginRight: 6 }} /> Harbor Gitlab
        </a>
      </div>
      <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
        {/* Bing风格搜索栏 */}
        {/* ...existing code... */}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 36 }}>
        <form
          onSubmit={e => {
            e.preventDefault();
            fetchRepos(inputVal);
          }}
          style={{ display: 'flex', alignItems: 'center', width: 600, maxWidth: '90%' }}
        >
          <input
            type="text"
            placeholder="输入项目名称搜索"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            style={{
              flex: 1,
              height: 48,
              borderRadius: '24px 0 0 24px',
              fontSize: 20,
              background: '#fff',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 16px 0 rgba(0,0,0,0.08)',
              paddingLeft: 28,
              outline: 'none',
              transition: 'box-shadow 0.2s',
              borderRight: 'none',
            }}
          />
          <button
            type="submit"
            style={{
              height: 48,
              minWidth: 100,
              borderRadius: '0 24px 24px 0',
              background: '#2563eb',
              color: '#fff',
              fontSize: 20,
              border: '1px solid #2563eb',
              borderLeft: 'none',
              cursor: 'pointer',
              fontWeight: 500,
              letterSpacing: 2,
              transition: 'background 0.2s',
            }}
          >
            搜索
          </button>
        </form>
      </div>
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
                  title={<span style={{ fontWeight: 600, fontSize: 18, color: '#2b3a55' }}>{repo.name}</span>}
                  bordered={false}
                  style={{
                    minHeight: 200,
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #e0e7ff 0%, #f0f4ff 100%)',
                    boxShadow: '0 4px 16px #e0e7ff',
                    cursor: 'pointer',
                    transition: 'box-shadow 0.2s',
                  }}
                  bodyStyle={{ padding: 20 }}
                  hoverable
                  onClick={() => fetchProjectRepos(repo.name)}
                >
                  <div style={{ marginBottom: 8, color: '#555', fontSize: 15 }}>
                    <span style={{ display: 'inline-block', minWidth: 60 }}>公开:</span>
                    <span style={{ color: repo.public ? '#52c41a' : '#faad14', fontWeight: 500 }}>{repo.public ? '是' : '否'}</span>
                  </div>
                  <div style={{ marginBottom: 8, color: '#555', fontSize: 15 }}>
                    <span style={{ display: 'inline-block', minWidth: 60 }}>创建时间:</span>
                    <span>{repo.creation_time ? repo.creation_time.slice(0, 10) : ''}</span>
                  </div>
                  <div style={{ marginBottom: 8, color: '#888', fontSize: 13 }}>
                    <span style={{ display: 'inline-block', minWidth: 60 }}>ID:</span>
                    <span>{repo.project_id}</span>
                  </div>
                  <div style={{ color: '#1890ff', marginTop: 12, fontWeight: 500, fontSize: 15 }}>点击卡片查看镜像</div>
                </Card>
              </Col>
            ))
          )}
        </Row>
      </Spin>
      {selectedProject && (
        <div style={{ marginTop: 40 }}>
          <h3 style={{ marginBottom: 24 }}>项目 {selectedProject} 下的镜像仓库</h3>
          <Spin spinning={loadingImages}>
            <Row gutter={[24, 24]}>
              {(!images || images.length === 0) && !loadingImages ? (
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Empty description="暂无镜像仓库" />
                </Col>
              ) : (
                images.map(image => {
                  // 取最新tag信息（假设artifacts[0]为最新）
                  // 取所有tag，生成复制命令
                  let tagList = [];
                  if (image.artifacts && image.artifacts.length > 0) {
                    image.artifacts.forEach(artifact => {
                      if (artifact.tags && artifact.tags.length > 0) {
                        artifact.tags.forEach(tag => {
                          tagList.push(tag.name);
                        });
                      }
                    });
                  }
                  // 默认复制第一个tag
                  const defaultTag = tagList.length > 0 ? tagList[0] : '';
                  const pullCmd = `docker pull mingpower.cn:8866/${image.name}${defaultTag ? ':' + defaultTag : ''}`;
                  // 所有tag的命令，带 version 信息（如有）
                  const allTagCmds = (image.artifacts && image.artifacts.length > 0)
                    ? image.artifacts.flatMap(artifact =>
                        (artifact.tags && artifact.tags.length > 0)
                          ? artifact.tags.map(tag => {
                              // version 可能在 tag 或 artifact.extra_attrs.version
                              let version = '';
                              if (tag.version) {
                                version = tag.version;
                              } else if (artifact.extra_attrs && artifact.extra_attrs.version) {
                                version = artifact.extra_attrs.version;
                              }
                              return `docker pull mingpower.cn:8866/${image.name}:${tag.name}` + (version ? `    # version: ${version}` : '');
                            })
                          : []
                      ).join('\n')
                    : '';
                  return (
                    <Col key={image.id || image.name} xs={24} sm={12} md={8} lg={6}>
                      <Card
                        title={<span style={{ fontWeight: 600, fontSize: 16, color: '#1d3557' }}>{image.name}</span>}
                        bordered={false}
                        style={{
                          minHeight: 120,
                          borderRadius: 14,
                          background: 'linear-gradient(135deg, #f8fafc 0%, #e0f7fa 100%)',
                          boxShadow: '0 2px 8px #e0f7fa',
                          marginBottom: 8,
                          transition: 'box-shadow 0.2s',
                        }}
                        bodyStyle={{ padding: 18 }}
                        hoverable
                        onClick={() => {
                          setModalCmd(allTagCmds || pullCmd);
                          setModalVisible(true);
                        }}
                      >
                        <div style={{ color: '#888', fontSize: 13, marginBottom: 8 }}>镜像</div>
                        <div style={{
                          background: '#f6ffed',
                          borderRadius: 6,
                          padding: '8px 10px',
                          fontSize: 13,
                          color: '#222',
                          marginBottom: 10,
                          display: 'flex',
                          alignItems: 'center',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                        }}>
                          <span style={{ color: '#52c41a', fontWeight: 500 }}>docker pull</span>
                          <Tooltip title={pullCmd.replace('docker pull ', '')} placement="topLeft">
                            <span style={{
                              color: '#1d3557',
                              marginLeft: 6,
                              flex: 1,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              cursor: 'pointer',
                              display: 'inline-block',
                              verticalAlign: 'middle',
                            }}>{pullCmd.replace('docker pull ', '')}</span>
                          </Tooltip>
                          <span
                            style={{
                              marginLeft: 12,
                              display: 'inline-flex',
                              alignItems: 'center',
                              cursor: 'pointer',
                              transition: 'transform 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                            onClick={e => {
                              e.stopPropagation();
                              navigator.clipboard.writeText(pullCmd);
                              message.success('已复制成功');
                            }}
                          >
                            <CopyOutlined style={{ color: '#1890ff', fontSize: 18 }} />
                          </span>
                        </div>
                        <div style={{
                          marginTop: 8,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}>
                          <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 16,
                            marginBottom: 2,
                          }}>
                            {/* 最新Tag名称 */}
                            <div style={{
                              minWidth: 120,
                              background: '#e8f5e9',
                              color: '#388e3c',
                              borderRadius: 6,
                              padding: '4px 14px',
                              fontWeight: 600,
                              fontSize: 13,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                            }}>最新Tag: <span style={{ fontWeight: 700, marginLeft: 4 }}>{(image.artifacts && image.artifacts[0] && image.artifacts[0].tags && image.artifacts[0].tags[0]) ? image.artifacts[0].tags[0].name : '--'}</span></div>
                            <div style={{
                              minWidth: 90,
                              background: '#e3f2fd',
                              color: '#1976d2',
                              borderRadius: 6,
                              padding: '4px 14px',
                              fontWeight: 600,
                              fontSize: 13,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                            }}>Pull次数: <span style={{ fontWeight: 700, marginLeft: 4 }}>{image.pull_count !== undefined ? image.pull_count : '--'}</span></div>
                            <div style={{
                              minWidth: 120,
                              background: '#fff3e0',
                              color: '#ef6c00',
                              borderRadius: 6,
                              padding: '4px 14px',
                              fontWeight: 600,
                              fontSize: 13,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                            }}>创建时间: <span style={{ fontWeight: 700, marginLeft: 4 }}>{image.creation_time ? image.creation_time.slice(0, 10) : '--'}</span></div>
                            <div style={{
                              minWidth: 80,
                              background: '#ede7f6',
                              color: '#6d4caf',
                              borderRadius: 6,
                              padding: '4px 14px',
                              fontWeight: 600,
                              fontSize: 13,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                            }}>项目: <span style={{ fontWeight: 700, marginLeft: 4 }}>{image.project_id !== undefined ? image.project_id : '--'}</span></div>
                          </div>
                          {/* tag详细信息卡片化 */}
                          {image.artifacts && image.artifacts.length > 0 && image.artifacts.map((artifact, idx) => (
                            artifact.tags && artifact.tags.length > 0 && artifact.tags.map((tag, tIdx) => (
                              <div key={tag.name + tIdx} style={{
                                background: '#f0f5ff',
                                borderRadius: 8,
                                padding: '10px 16px',
                                marginBottom: 2,
                                display: 'flex',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                boxShadow: '0 1px 4px #e6eaf3',
                                gap: 14,
                              }}>
                                <span style={{
                                  background: '#1890ff',
                                  color: '#fff',
                                  borderRadius: 4,
                                  padding: '2px 12px',
                                  fontWeight: 700,
                                  fontSize: 14,
                                  marginRight: 10,
                                  letterSpacing: 1,
                                }}>Tag: {tag.name}</span>
                                <span style={{ color: '#555', fontSize: 13, fontWeight: 500 }}>大小: <span style={{ fontWeight: 700 }}>{artifact.size ? (artifact.size / 1024 / 1024).toFixed(2) + ' MB' : '--'}</span></span>
                                <span style={{ color: '#888', fontSize: 13 }}>Digest: <span style={{ fontWeight: 500 }}>{artifact.digest ? artifact.digest.slice(0, 16) + '...' : '--'}</span></span>
                                <span style={{ color: '#888', fontSize: 13 }}>架构: <span style={{ fontWeight: 500 }}>{artifact.extra_attrs && artifact.extra_attrs.architecture ? artifact.extra_attrs.architecture : '--'}</span></span>
                              </div>
                            ))
                          ))}
                        </div>
                      </Card>
                    </Col>
                  );
                })
              )}
            </Row>
          </Spin>
        </div>
      )}
      <Modal
        title="拉取命令"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        bodyStyle={{ padding: 0 }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', padding: 0 }}>
          <pre style={{
            background: '#f6f8fa',
            borderRadius: '8px 0 0 8px',
            padding: 18,
            fontSize: 15,
            overflowX: 'auto',
            margin: 0,
            flex: 1,
            minHeight: 120,
            userSelect: 'all',
            borderRight: '1px solid #e5e7eb',
            wordBreak: 'break-all',
          }}>
            <code>{modalCmd}</code>
          </pre>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minWidth: 60,
              background: '#f6f8fa',
              borderRadius: '0 8px 8px 0',
              cursor: 'pointer',
              transition: 'background 0.18s, transform 0.18s',
              fontSize: 24,
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.18)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            onClick={() => {
              navigator.clipboard.writeText(modalCmd);
              message.success('已复制成功');
            }}
          >
            <CopyOutlined style={{ color: '#2563eb', fontSize: 28 }} />
          </span>
        </div>
      </Modal>
    </React.Fragment>
  );
};

export default HarborRepoList;
