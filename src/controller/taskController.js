    import Task from "../modules/Task.js";

    const getTask = async (req, res) => {
  const { filter = "today" } = req.query;
  const now = new Date();
  let startDate, endDate;

  switch (filter) {
    case "today":
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      break;
    case "week": {
      const mondayDate = now.getDate() - (now.getDay() - 1) - (now.getDay() === 0 ? 7 : 0);
      startDate = new Date(now.getFullYear(), now.getMonth(), mondayDate);
      endDate = new Date(now.getFullYear(), now.getMonth(), mondayDate + 7);
      break;
    }
    case "month":
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      break;
    case "all":
    default:
      startDate = null;
      endDate = null;
      break;
  }

  const query = startDate
    ? { createdAt: { $gte: startDate, $lt: endDate } }
    : {};

  try {
    const result = await Task.aggregate([
      { $match: query },
      {
        $facet: {
          tasks: [{ $sort: { createdAt: -1 } }],
          activeCount: [{ $match: { status: "active" } }, { $count: "count" }],
          completeCount: [{ $match: { status: "complete" } }, { $count: "count" }],
        },
      },
    ]);

    const tasks = result[0].tasks;
    const activeCount = result[0].activeCount[0]?.count || 0;
    const completeCount = result[0].completeCount[0]?.count || 0;
    res.status(200).json({ tasks, activeCount, completeCount });
  } catch (error) {
    console.log("Loi ghi goi getAllTask", error);
    res.status(500).json({ message: "Loi he thong" });
  }
};

    const createTask = async (req, res) => {
    try {
        const { title } = req.body;  
        const task = new Task({ title: title });

        const newTask = await task.save();
        res.status(201).json(newTask);
    } catch (error) {
        console.log("Loi ghi goi createTask", error);
        res.status(500).json({ message: "Loi he thong" });
    }
    };


    const updateTask = async (req, res) => {
        try {
            const {title, status, completedAt} = req.body;
            const updateTask =  await Task.findByIdAndUpdate(req.params.id, {title, status, completedAt}, {new: true});
            if (!updateTask) {
                return res.status(404).json({message: "khong tim thay task"});
            }
            res.status(200).json(updateTask);
        } catch (error) {
            console.log("Loi ghi goi updateTask", error);
        res.status(500).json({ message: "Loi he thong" });
    }
    }



    const deleteTask =  async (req, res) => {
        try {
            const deleteTask = await Task.findByIdAndDelete(req.params.id);
            if (!deleteTask) {
                return res.status(404).json({message: "khong tim thay task"});
            }
            res.status(200).json(deleteTask);
        } catch (error) {
            console.log("Loi ghi goi deleteTask", error);
            res.status(500).json({ message: "Loi he thong" });
        }
    };

    export { getTask, createTask, updateTask, deleteTask };