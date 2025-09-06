import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Alert,
  LinearProgress,
  Fab,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Flag as FlagIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';

interface Goal {
  id: number;
  title: string;
  category: string;
  targetDuration: number;
  durationPerSession: number;
  targetSessions: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'paused';
  completedSessions?: number;
  completionRate?: number;
}

const CATEGORIES = [
  '운동', '학습', '독서', '취미', '건강', '기타'
];

const Goals: React.FC = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [open, setOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    targetDuration: 0,
    durationPerSession: 30,
    targetSessions: 0,
    startDate: dayjs(),
    endDate: dayjs().add(1, 'month'),
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // TODO: 실제 API 호출로 대체
    // 임시 데이터
    setTimeout(() => {
      setGoals([
        {
          id: 1,
          title: '영어 공부',
          category: '학습',
          targetDuration: 1800, // 30시간
          durationPerSession: 30,
          targetSessions: 60,
          startDate: '2024-01-01',
          endDate: '2024-03-31',
          status: 'active',
          completedSessions: 25,
          completionRate: 42,
        },
        {
          id: 2,
          title: '헬스장 운동',
          category: '운동',
          targetDuration: 1200, // 20시간
          durationPerSession: 60,
          targetSessions: 20,
          startDate: '2024-01-01',
          endDate: '2024-02-29',
          status: 'active',
          completedSessions: 8,
          completionRate: 40,
        },
        {
          id: 3,
          title: '독서',
          category: '독서',
          targetDuration: 600, // 10시간
          durationPerSession: 30,
          targetSessions: 20,
          startDate: '2024-01-01',
          endDate: '2024-02-29',
          status: 'paused',
          completedSessions: 5,
          completionRate: 25,
        },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const handleOpen = (goal?: Goal) => {
    if (goal) {
      setEditingGoal(goal);
      setFormData({
        title: goal.title,
        category: goal.category,
        targetDuration: goal.targetDuration,
        durationPerSession: goal.durationPerSession,
        targetSessions: goal.targetSessions,
        startDate: dayjs(goal.startDate),
        endDate: dayjs(goal.endDate),
      });
    } else {
      setEditingGoal(null);
      setFormData({
        title: '',
        category: '',
        targetDuration: 0,
        durationPerSession: 30,
        targetSessions: 0,
        startDate: dayjs(),
        endDate: dayjs().add(1, 'month'),
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingGoal(null);
    setError('');
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      setError('제목을 입력해주세요.');
      return;
    }
    if (!formData.category) {
      setError('카테고리를 선택해주세요.');
      return;
    }
    if (formData.targetDuration <= 0) {
      setError('목표 시간을 입력해주세요.');
      return;
    }
    if (formData.durationPerSession <= 0) {
      setError('세션당 시간을 입력해주세요.');
      return;
    }

    const goalData = {
      ...formData,
      startDate: formData.startDate.format('YYYY-MM-DD'),
      endDate: formData.endDate.format('YYYY-MM-DD'),
      targetSessions: Math.ceil(formData.targetDuration / formData.durationPerSession),
    };

    if (editingGoal) {
      // 수정
      setGoals(goals.map(g => 
        g.id === editingGoal.id 
          ? { ...g, ...goalData }
          : g
      ));
    } else {
      // 추가
      const newGoal: Goal = {
        id: Date.now(),
        ...goalData,
        status: 'active',
        completedSessions: 0,
        completionRate: 0,
      };
      setGoals([...goals, newGoal]);
    }

    handleClose();
  };

  const handleDelete = (id: number) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const handleStatusChange = (id: number, status: 'active' | 'paused' | 'completed') => {
    setGoals(goals.map(g => 
      g.id === id ? { ...g, status } : g
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'paused':
        return 'warning';
      case 'completed':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '진행중';
      case 'paused':
        return '일시정지';
      case 'completed':
        return '완료';
      default:
        return status;
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      '운동': 'error',
      '학습': 'primary',
      '독서': 'secondary',
      '취미': 'success',
      '건강': 'info',
      '기타': 'default',
    };
    return colors[category] || 'default';
  };

  if (loading) {
    return (
      <Box>
        <Typography>로딩 중...</Typography>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">
            목표 관리
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
          >
            목표 추가
          </Button>
        </Box>

        <Typography variant="body1" color="text.secondary" mb={3}>
          달성하고 싶은 목표를 설정하세요. AI가 최적의 일정을 생성해드립니다.
        </Typography>

        <Grid container spacing={3}>
          {goals.map((goal) => (
            <Grid item xs={12} md={6} lg={4} key={goal.id}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <FlagIcon sx={{ mr: 1 }} />
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                      {goal.title}
                    </Typography>
                    <Chip
                      label={getStatusText(goal.status)}
                      color={getStatusColor(goal.status) as any}
                      size="small"
                    />
                  </Box>

                  <Box display="flex" gap={1} mb={2}>
                    <Chip
                      label={goal.category}
                      color={getCategoryColor(goal.category) as any}
                      size="small"
                    />
                    <Chip
                      label={`${goal.durationPerSession}분/세션`}
                      variant="outlined"
                      size="small"
                    />
                  </Box>

                  <Box mb={2}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2">
                        진행률: {goal.completedSessions} / {goal.targetSessions} 세션
                      </Typography>
                      <Typography variant="body2">
                        {goal.completionRate}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={goal.completionRate}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>

                  <Typography variant="body2" color="text.secondary" mb={2}>
                    기간: {goal.startDate} ~ {goal.endDate}
                  </Typography>

                  <Box display="flex" gap={1}>
                    <IconButton
                      size="small"
                      onClick={() => handleStatusChange(goal.id, goal.status === 'active' ? 'paused' : 'active')}
                    >
                      {goal.status === 'active' ? <PauseIcon /> : <PlayIcon />}
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleStatusChange(goal.id, 'completed')}
                    >
                      <CheckCircleIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleOpen(goal)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(goal.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {goals.length === 0 && (
          <Box textAlign="center" py={8}>
            <FlagIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              아직 등록된 목표가 없습니다
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              첫 번째 목표를 추가해보세요!
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpen()}
            >
              목표 추가하기
            </Button>
          </Box>
        )}

        {/* 목표 추가/수정 다이얼로그 */}
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
          <DialogTitle>
            {editingGoal ? '목표 수정' : '새 목표 추가'}
          </DialogTitle>
          <DialogContent>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            
            <TextField
              autoFocus
              margin="dense"
              label="목표 제목"
              fullWidth
              variant="outlined"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              sx={{ mb: 2 }}
            />

            <FormControl fullWidth margin="dense" sx={{ mb: 2 }}>
              <InputLabel>카테고리</InputLabel>
              <Select
                value={formData.category}
                label="카테고리"
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {CATEGORIES.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              margin="dense"
              label="목표 시간 (분)"
              type="number"
              fullWidth
              variant="outlined"
              value={formData.targetDuration}
              onChange={(e) => setFormData({ ...formData, targetDuration: parseInt(e.target.value) || 0 })}
              sx={{ mb: 2 }}
            />

            <TextField
              margin="dense"
              label="세션당 시간 (분)"
              type="number"
              fullWidth
              variant="outlined"
              value={formData.durationPerSession}
              onChange={(e) => setFormData({ ...formData, durationPerSession: parseInt(e.target.value) || 0 })}
              sx={{ mb: 2 }}
            />

            <Box display="flex" gap={2}>
              <DatePicker
                label="시작 날짜"
                value={formData.startDate}
                onChange={(newValue) => setFormData({ ...formData, startDate: newValue as Dayjs })}
                sx={{ flex: 1 }}
              />
              <DatePicker
                label="종료 날짜"
                value={formData.endDate}
                onChange={(newValue) => setFormData({ ...formData, endDate: newValue as Dayjs })}
                sx={{ flex: 1 }}
              />
            </Box>

            {formData.targetDuration > 0 && formData.durationPerSession > 0 && (
              <Alert severity="info" sx={{ mt: 2 }}>
                예상 세션 수: {Math.ceil(formData.targetDuration / formData.durationPerSession)}회
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>취소</Button>
            <Button onClick={handleSubmit} variant="contained">
              {editingGoal ? '수정' : '추가'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default Goals;
