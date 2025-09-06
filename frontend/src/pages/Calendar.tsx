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
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Fab,
} from '@mui/material';
import {
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  AccessTime as AccessTimeIcon,
  Flag as FlagIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { ko } from 'date-fns/locale';

const locales = {
  'ko': ko,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface CalendarEvent {
  id: number;
  title: string;
  start: Date;
  end: Date;
  type: 'routine' | 'goal' | 'gap';
  status: 'pending' | 'completed' | 'missed' | 'cancelled';
  category?: string;
  goalId?: number;
}

const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: 실제 API 호출로 대체
    // 임시 데이터
    setTimeout(() => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      setEvents([
        {
          id: 1,
          title: '영어 공부',
          start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 7, 0),
          end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 7, 30),
          type: 'goal',
          status: 'completed',
          category: '학습',
          goalId: 1,
        },
        {
          id: 2,
          title: '업무 시간',
          start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0),
          end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0),
          type: 'routine',
          status: 'pending',
        },
        {
          id: 3,
          title: '헬스장 운동',
          start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 19, 0),
          end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 20, 0),
          type: 'goal',
          status: 'pending',
          category: '운동',
          goalId: 2,
        },
        {
          id: 4,
          title: '명상',
          start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 21, 0),
          end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 21, 15),
          type: 'gap',
          status: 'pending',
        },
        {
          id: 5,
          title: '영어 공부',
          start: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 7, 0),
          end: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 7, 30),
          type: 'goal',
          status: 'pending',
          category: '학습',
          goalId: 1,
        },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedEvent(null);
  };

  const handleStatusChange = (eventId: number, status: 'completed' | 'missed' | 'cancelled') => {
    setEvents(events.map(e => 
      e.id === eventId ? { ...e, status } : e
    ));
    handleClose();
  };

  const getEventStyle = (event: CalendarEvent) => {
    const baseStyle = {
      borderRadius: '4px',
      border: 'none',
      color: 'white',
      padding: '2px 4px',
      fontSize: '12px',
    };

    switch (event.type) {
      case 'routine':
        return {
          ...baseStyle,
          backgroundColor: '#1976d2',
        };
      case 'goal':
        return {
          ...baseStyle,
          backgroundColor: event.status === 'completed' ? '#4caf50' : '#ff9800',
        };
      case 'gap':
        return {
          ...baseStyle,
          backgroundColor: '#9c27b0',
        };
      default:
        return baseStyle;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'missed':
        return 'error';
      case 'cancelled':
        return 'default';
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
      case 'cancelled':
        return '취소';
      default:
        return status;
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'routine':
        return '필수 루틴';
      case 'goal':
        return '목표 세션';
      case 'gap':
        return '틈새 루틴';
      default:
        return type;
    }
  };

  if (loading) {
    return (
      <Box>
        <Typography>로딩 중...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          캘린더
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
        >
          일정 생성
        </Button>
      </Box>

      <Typography variant="body1" color="text.secondary" mb={3}>
        AI가 생성한 일정을 확인하고 실행 여부를 체크하세요.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box height="600px">
                <Calendar
                  localizer={localizer}
                  events={events}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: '100%' }}
                  onSelectEvent={handleSelectEvent}
                  eventPropGetter={(event) => ({
                    style: getEventStyle(event as CalendarEvent),
                  })}
                  views={['month', 'week', 'day']}
                  defaultView="week"
                  culture="ko"
                  messages={{
                    next: '다음',
                    previous: '이전',
                    today: '오늘',
                    month: '월',
                    week: '주',
                    day: '일',
                    agenda: '일정',
                    date: '날짜',
                    time: '시간',
                    event: '이벤트',
                    noEventsInRange: '이 기간에 일정이 없습니다.',
                    showMore: (total) => `+${total}개 더 보기`,
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                범례
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <Box
                      width={16}
                      height={16}
                      bgcolor="#1976d2"
                      borderRadius={1}
                    />
                  </ListItemIcon>
                  <ListItemText primary="필수 루틴" />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Box
                      width={16}
                      height={16}
                      bgcolor="#ff9800"
                      borderRadius={1}
                    />
                  </ListItemIcon>
                  <ListItemText primary="목표 세션 (예정)" />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Box
                      width={16}
                      height={16}
                      bgcolor="#4caf50"
                      borderRadius={1}
                    />
                  </ListItemIcon>
                  <ListItemText primary="목표 세션 (완료)" />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Box
                      width={16}
                      height={16}
                      bgcolor="#9c27b0"
                      borderRadius={1}
                    />
                  </ListItemIcon>
                  <ListItemText primary="틈새 루틴" />
                </ListItem>
              </List>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>
                오늘의 일정
              </Typography>
              <List dense>
                {events
                  .filter(event => {
                    const today = new Date();
                    return event.start.toDateString() === today.toDateString();
                  })
                  .sort((a, b) => a.start.getTime() - b.start.getTime())
                  .map((event) => (
                    <ListItem key={event.id} divider>
                      <ListItemText
                        primary={event.title}
                        secondary={`${format(event.start, 'HH:mm')} - ${format(event.end, 'HH:mm')}`}
                      />
                      <Chip
                        label={getStatusText(event.status)}
                        color={getStatusColor(event.status) as any}
                        size="small"
                      />
                    </ListItem>
                  ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 일정 상세 다이얼로그 */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center">
            {selectedEvent?.type === 'routine' && <ScheduleIcon sx={{ mr: 1 }} />}
            {selectedEvent?.type === 'goal' && <FlagIcon sx={{ mr: 1 }} />}
            {selectedEvent?.type === 'gap' && <AccessTimeIcon sx={{ mr: 1 }} />}
            {selectedEvent?.title}
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedEvent && (
            <Box>
              <Box display="flex" gap={1} mb={2}>
                <Chip
                  label={getTypeText(selectedEvent.type)}
                  color="primary"
                  size="small"
                />
                <Chip
                  label={getStatusText(selectedEvent.status)}
                  color={getStatusColor(selectedEvent.status) as any}
                  size="small"
                />
                {selectedEvent.category && (
                  <Chip
                    label={selectedEvent.category}
                    variant="outlined"
                    size="small"
                  />
                )}
              </Box>

              <Typography variant="body2" color="text.secondary" mb={2}>
                시간: {format(selectedEvent.start, 'yyyy년 MM월 dd일 HH:mm')} - {format(selectedEvent.end, 'HH:mm')}
              </Typography>

              {selectedEvent.status === 'pending' && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  이 일정을 완료하셨나요?
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>닫기</Button>
          {selectedEvent?.status === 'pending' && (
            <>
              <Button
                onClick={() => handleStatusChange(selectedEvent.id, 'missed')}
                color="error"
                startIcon={<CancelIcon />}
              >
                미실행
              </Button>
              <Button
                onClick={() => handleStatusChange(selectedEvent.id, 'completed')}
                color="success"
                startIcon={<CheckCircleIcon />}
                variant="contained"
              >
                완료
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CalendarPage;
