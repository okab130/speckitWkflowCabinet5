import React, { useState, useEffect } from 'react';
import { Tree, Spin } from 'antd';
import { FolderOutlined, FolderOpenOutlined } from '@ant-design/icons';
import type { DataNode } from 'antd/es/tree';
import { CabinetFolder } from '../types/cabinet';
import cabinetService from '../services/cabinetService';

interface FolderTreeViewProps {
  onSelect: (folderId: string) => void;
  defaultSelectedKey?: string;
}

const FolderTreeView: React.FC<FolderTreeViewProps> = ({
  onSelect,
  defaultSelectedKey,
}) => {
  const [treeData, setTreeData] = useState<DataNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>(
    defaultSelectedKey ? [defaultSelectedKey] : []
  );

  useEffect(() => {
    loadFolders();
  }, []);

  const loadFolders = async () => {
    setLoading(true);
    try {
      const folders = await cabinetService.getFolderHierarchy();
      const tree = buildTreeData(folders);
      setTreeData(tree);
      
      // Auto-expand root nodes
      const rootKeys = tree.map((node) => node.key);
      setExpandedKeys(rootKeys);
    } catch (error) {
      console.error('Failed to load folders:', error);
    } finally {
      setLoading(false);
    }
  };

  const buildTreeData = (folders: CabinetFolder[]): DataNode[] => {
    const folderMap = new Map<string, CabinetFolder & { children?: CabinetFolder[] }>();
    
    // Create a map of all folders
    folders.forEach((folder) => {
      folderMap.set(folder.id, { ...folder, children: [] });
    });

    // Build tree structure
    const rootNodes: CabinetFolder[] = [];
    folders.forEach((folder) => {
      if (folder.parentId === null) {
        rootNodes.push(folderMap.get(folder.id)!);
      } else {
        const parent = folderMap.get(folder.parentId);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(folderMap.get(folder.id)!);
        }
      }
    });

    // Convert to Ant Design tree format
    const convertToTreeNode = (folder: CabinetFolder & { children?: CabinetFolder[] }): DataNode => {
      return {
        key: folder.id,
        title: folder.name,
        icon: <FolderOutlined />,
        children: folder.children?.map(convertToTreeNode),
      };
    };

    return rootNodes.map(convertToTreeNode);
  };

  const handleSelect = (keys: React.Key[]) => {
    if (keys.length > 0) {
      setSelectedKeys(keys);
      onSelect(keys[0] as string);
    }
  };

  const handleExpand = (keys: React.Key[]) => {
    setExpandedKeys(keys);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Spin />
      </div>
    );
  }

  return (
    <Tree
      showIcon
      defaultExpandAll
      expandedKeys={expandedKeys}
      selectedKeys={selectedKeys}
      treeData={treeData}
      onSelect={handleSelect}
      onExpand={handleExpand}
      switcherIcon={<FolderOpenOutlined />}
      style={{ background: '#fafafa', padding: 16, minHeight: 400 }}
    />
  );
};

export default FolderTreeView;
