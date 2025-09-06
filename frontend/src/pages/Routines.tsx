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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';

interface EssentialRoutine {
  id: number;
  title: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  preparationTime: number;
  cleanupTime: number;
}

const DAYS_OF_WEEK = [
  '일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'
];

const Routines: React.FC = () => {
  const [routines, setRoutines] = useState<EssentialRoutine[]>([]);
  const [open, setOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<EssentialRoutine | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    dayOfWeek: 1,
    startTime: dayjs().hour(9).minute(0),
    endTime: dayjs().hour(17).minute(0),
    preparationTime: 0,
    cleanupTime: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // TODO: 실제 API 호출로 대체
    // 임시 데이터
    setTimeout(() => {
      setRoutines([
        {
          id: 1,
          title: '업무 시간',
          dayOfWeek: 1,
          startTime: '09:00',
          endTime: '18:00',
          preparationTime: 30,
          cleanupTime: 30,
        },
        {
          id: 2,
          title: '업무 시간',
          dayOfWeek: 2,
          startTime: '09:00',
          endTime: '18:00',
          preparationTime: 30,
          cleanupTime: 30,
        },
        {
          id: 3,
          title: '업무 시간',
          dayOfWeek: 3,
          startTime: '09:00',
          endTime: '18:00',
          preparationTime: 30,
          cleanupTime: 30,
        },
        {
          id: 4,
          title: '업무 시간',
          dayOfWeek: 4,
          startTime: '09:00',
          endTime: '18:00',
          preparationTime: 30,
          cleanupTime: 30,
        },
        {
          id: 5,
          title: '업무 시간',
          dayOfWeek: 5,
          startTime: '09:00',
          endTime: '18:00',
          preparationTime: 30,
          cleanupTime: 30,
        },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const handleOpen = (routine?: EssentialRoutine) => {
    if (routine) {
      setEditingRoutine(routine);
      setFormData({
        title: routine.title,
        dayOfWeek: routine.dayOfWeek,
        startTime: dayjs(routine.startTime, 'HH:mm'),
        endTime: dayjs(routine.endTime, 'HH:mm'),
        preparationTime: routine.preparationTime,
        cleanupTime: routine.cleanupTime,
      });
    } else {
      setEditingRoutine(null);
      setFormData({
        title: '',
        dayOfWeek: 1,
        startTime: dayjs().hour(9).minute(0),
        endTime: dayjs().hour(17).minute(0),
        preparationTime: 0,
        cleanupTime: 0,
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingRoutine(null);
    setError('');
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      setError('제목을 입력해주세요.');
      return;
    }

    const routineData = {
      ...formData,
      startTime: formData.startTime.format('HH:mm'),
      endTime: formData.endTime.format('HH:mm'),
    };

    if (editingRoutine) {
      // 수정
      setRoutines(routines.map(r => 
        r.id === editingRoutine.id 
          ? { ...r, ...routineData }
          : r
      ));
    } else {
      // 추가
      const newRoutine: EssentialRoutine = {
        id: Date.now(),
        ...routineData,
      };
      setRoutines([...routines, newRoutine]);
    }

    handleClose();
  };

  const handleDelete = (id: number) => {
    setRoutines(routines.filter(r => r.id !== id));
  };

  const getDayColor = (dayOfWeek: number) => {
    const colors = [
      'default', 'primary', 'secondary', 'success', 'warning', 'info', 'error'
    ];
    return colors[dayOfWeek];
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
            필수 루틴 관리
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
          >
            루틴 추가
          </Button>
        </Box>

        <Typography variant="body1" color="text.secondary" mb={3}>
          매일 반복되는 필수 루틴을 등록하세요. AI가 이 시간을 피해 목표 달성 일정을 생성합니다.
        </Typography>

        <Grid container spacing={3}>
          {DAYS_OF_WEEK.map((day, index) => {
            const dayRoutines = routines.filter(r => r.dayOfWeek === index);
            return (
              <Grid item xs={12} md={6} lg={4} key={index}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <ScheduleIcon sx={{ mr: 1 }} />
                      <Typography variant="h6">
                        {day}
                      </Typography>
                      <Chip
                        label={dayRoutines.length}개
                        color={getDayColor(index) as any}
                        size="small"
                        sx={{ ml: 'auto' }}
                      />
                    </Box>

                    {dayRoutines.length === 0 ? (
                      <Typography color="text.secondary" align="center" py={2}>
                        등록된 루틴이 없습니다
                      </Typography>
                    ) : (
                      <List dense>
                        {dayRoutines.map((routine) => (
                          <ListItem key={routine.id} divider>
                            <ListItemText
                              primary={routine.title}
                              secondary={`${routine.startTime} - ${routine.endTime}`}
                            />
                            <ListItemSecondaryAction>
                              <IconButton
                                edge="end"
                                onClick={() => handleOpen(routine)}
                                size="small"
                              >
                                <EditIcon />
                              </IconButton>
                              <IconButton
                                edge="end"
                                onClick={() => handleDelete(routine.id)}
                                size="small"
                              >
                                <DeleteIcon />
                              </IconButton>
                            </ListItemSecondaryAction>
                          </ListItem>
                        ))}
                      </List>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {/* 루틴 추가/수정 다이얼로그 */}
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
          <DialogTitle>
            {editingRoutine ? '루틴 수정' : '새 루틴 추가'}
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
              label="루틴 제목"
              fullWidth
              variant="outlined"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              sx={{ mb: 2 }}
            />

            <FormControl fullWidth margin="dense" sx={{ mb: 2 }}>
              <InputLabel>요일</InputLabel>
              <Select
                value={formData.dayOfWeek}
                label="요일"
                onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value as number })}
              >
                {DAYS_OF_WEEK.map((day, index) => (
                  <MenuItem key={index} value={index}>
                    {day}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box display="flex" gap={2} mb={2}>
              <TimePicker
                label="시작 시간"
                value={formData.startTime}
                onChange={(newValue) => setFormData({ ...formData, startTime: newValue as Dayjs })}
                sx={{ flex: 1 }}
              />
              <TimePicker
                label="종료 시간"
                value={formData.endTime}
                onChange={(newValue) => setFormData({ ...formData, endTime: newValue as Dayjs })}
                sx={{ flex: 1 }}
              />
            </Box>

            <Box display="flex" gap={2}>
              <TextField
                label="준비 시간 (분)"
                type="number"
                value={formData.preparationTime}
                onChange={(e) => setFormData({ ...formData, preparationTime: parseInt(e.target.value) || 0 })}
                sx={{ flex: 1 }}
              />
              <TextField
                label="마무리 시간 (분)"
                type="number"
                value={formData.cleanupTime}
                onChange={(e) => setFormData({ ...formData, cleanupTime: parseInt(e.target.value) || 0 })}
                sx={{ flex: 1 }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>취소</Button>
            <Button onClick={handleSubmit} variant="contained">
              {editingRoutine ? '수정' : '추가'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default Routines;
