import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Flag as FlagIcon,
  CheckCircle as CheckCircleIcon,
  AccessTime as AccessTimeIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
// import { useAuth } from '../contexts/AuthContext';

interface DashboardStats {
  totalRoutines: number;
  activeGoals: number;
  completedSessions: number;
  totalSessions: number;
  completionRate: number;
}

interface RecentActivity {
  id: number;
  type: 'routine' | 'goal' | 'schedule';
  title: string;
  time: string;
  status: 'completed' | 'pending' | 'missed';
}

const Dashboard: React.FC = () => {
  // const { user } = useAuth();
  const user = { name: '사용자' }; // 하드코딩된 사용자 정보
  const [stats, setStats] = useState<DashboardStats>({
    totalRoutines: 0,
    activeGoals: 0,
    completedSessions: 0,
    totalSessions: 0,
    completionRate: 0,
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: 실제 API 호출로 대체
    // 임시 데이터
    setTimeout(() => {
      setStats({
        totalRoutines: 5,
        activeGoals: 3,
        completedSessions: 12,
        totalSessions: 20,
        completionRate: 60,
      });

      setRecentActivities([
        {
          id: 1,
          type: 'schedule',
          title: '영어 공부',
          time: '오전 7:00 - 7:30',
          status: 'completed',
        },
        {
          id: 2,
          type: 'schedule',
          title: '운동',
          time: '오후 6:00 - 7:00',
          status: 'pending',
        },
        {
          id: 3,
          type: 'routine',
          title: '명상',
          time: '오전 6:30 - 6:45',
          status: 'completed',
        },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'missed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return '완료';
      case 'pending':
        return '예정';
      case 'missed':
        return '미실행';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        안녕하세요, {user?.name}님! 👋
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        오늘도 목표 달성을 위해 함께해요!
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* 통계 카드들 */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <ScheduleIcon color="primary" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    필수 루틴
                  </Typography>
                  <Typography variant="h4">
                    {stats.totalRoutines}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <FlagIcon color="secondary" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    활성 목표
                  </Typography>
                  <Typography variant="h4">
                    {stats.activeGoals}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    완료된 세션
                  </Typography>
                  <Typography variant="h4">
                    {stats.completedSessions}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <TrendingUpIcon color="info" sx={{ mr: 1 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    달성률
                  </Typography>
                  <Typography variant="h4">
                    {stats.completionRate}%
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 진행률 표시 */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                이번 주 진행률
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2">
                    완료된 세션: {stats.completedSessions} / {stats.totalSessions}
                  </Typography>
                  <Typography variant="body2">
                    {stats.completionRate}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={stats.completionRate}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 빠른 액션 */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                빠른 액션
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button variant="contained" fullWidth>
                  새 목표 추가
                </Button>
                <Button variant="outlined" fullWidth>
                  루틴 관리
                </Button>
                <Button variant="outlined" fullWidth>
                  캘린더 보기
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 최근 활동 */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                최근 활동
              </Typography>
              <List>
                {recentActivities.map((activity, index) => (
                  <React.Fragment key={activity.id}>
                    <ListItem>
                      <ListItemIcon>
                        <AccessTimeIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary={activity.title}
                        secondary={activity.time}
                      />
                      <Chip
                        label={getStatusText(activity.status)}
                        color={getStatusColor(activity.status) as any}
                        size="small"
                      />
                    </ListItem>
                    {index < recentActivities.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
